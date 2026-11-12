// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./ITRC20.sol";
import "./Ownable.sol";
import "./Pausable.sol";

/**
 * @title UsualGovernanceToken ($USUAL, USUALx Liquid Staking & lUSUALx Time-Locked Revenue Sharing)
 * @dev Implements the Usual Protocol disinflationary governance token ($USUAL), liquid staked USUALx,
 *      time-locked lUSUALx (1m / 3m / 6m / 12m up to 27% APY), the 90% Weekly Revenue Switch,
 *      and the 1/3 burn + 1/3 USUALx + 1/3 Treasury unstaking fee mechanism.
 */
contract UsualGovernanceToken is ITRC20, Ownable, Pausable {
    string public constant name = "Usual Governance Token";
    string public constant symbol = "USUAL";
    uint8 public constant decimals = 6;

    ITRC20 public ftusdt; // USD0 / FTUSDT used for Weekly Revenue Switch payouts
    address public rwaEngine;
    address public daoTreasury;

    uint256 private _totalSupply;
    uint256 public totalBurned;
    uint256 public totalUsualXShares;
    uint256 public totalStakedUsual;
    uint256 public totalWeightedLockedShares;
    uint256 public totalRevenueDistributedUSD;
    uint256 public accRevenuePerWeightedShare; // Scaled by 1e12

    // Revenue distribution constants (90% to USUALx/lUSUALx holders, 10% to DAO Treasury)
    uint256 public constant COMMUNITY_REVENUE_BPS = 9000;
    uint256 public constant TREASURY_REVENUE_BPS = 1000;
    uint256 public unstakeExitFeeBps = 1000; // 10% early unstake fee (1/3 burned, 1/3 to stakers, 1/3 treasury)

    // Disinflationary emission rate per 1 USD0 locked in bUSD0 (in basis points, decays as TVL rises)
    uint256 public emissionRateBps = 900; // 9% base USUAL emission on bUSD0

    struct LockPosition {
        uint256 usualAmount;
        uint256 usualXShares;
        uint256 weightedShares;
        uint256 lockDuration; // 30 days, 90 days, 180 days, or 365 days
        uint256 unlockTimestamp;
        uint256 multiplierBps; // 12000 (1.2x), 14000 (1.4x), 18000 (1.8x), 27000 (2.7x)
        uint256 rewardDebt;
        uint256 claimedRevenueUSD;
        bool active;
    }

    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;
    mapping(address => uint256) public usualXBalance;
    mapping(address => LockPosition[]) public userLocks;

    event UsualStaked(address indexed user, uint256 usualAmount, uint256 usualXReceived);
    event UsualUnstaked(address indexed user, uint256 usualXBurned, uint256 usualReturned, uint256 burnedPart);
    event UsualLocked(
        address indexed user,
        uint256 indexed lockIndex,
        uint256 usualAmount,
        uint256 durationDays,
        uint256 multiplierBps
    );
    event UsualUnlocked(address indexed user, uint256 indexed lockIndex, uint256 usualReturned);
    event WeeklyRevenueDistributed(uint256 totalRevenueUSD, uint256 communityShareUSD, uint256 treasuryShareUSD);
    event RevenueClaimed(address indexed user, uint256 indexed lockIndex, uint256 usd0Amount);
    event BurnedForBondRedemption(address indexed user, uint256 burnedAmount);

    modifier onlyRWAEngineOrOwner() {
        require(msg.sender == rwaEngine || msg.sender == owner(), "Caller is not RWAEngine or Owner");
        _;
    }

    constructor(address _ftusdt, address _daoTreasury, uint256 initialSupplyWholeTokens) {
        require(_ftusdt != address(0), "Invalid FTUSDT address");
        ftusdt = ITRC20(_ftusdt);
        daoTreasury = _daoTreasury != address(0) ? _daoTreasury : msg.sender;

        uint256 initAmount = initialSupplyWholeTokens * (10 ** uint256(decimals));
        _mint(msg.sender, initAmount);
    }

    function setRWAEngine(address _rwaEngine) external onlyOwner {
        require(_rwaEngine != address(0), "Invalid engine address");
        rwaEngine = _rwaEngine;
    }

    function setDaoTreasury(address _daoTreasury) external onlyOwner {
        require(_daoTreasury != address(0), "Invalid treasury address");
        daoTreasury = _daoTreasury;
    }

    // =============================================================
    // TRC-20 / ERC-20 STANDARD IMPLEMENTATION
    // =============================================================

    function totalSupply() public view override returns (uint256) {
        return _totalSupply;
    }

    function balanceOf(address account) public view override returns (uint256) {
        return _balances[account];
    }

    function transfer(address recipient, uint256 amount) public override whenNotPaused returns (bool) {
        _transfer(msg.sender, recipient, amount);
        return true;
    }

    function allowance(address ownerAddr, address spender) public view override returns (uint256) {
        return _allowances[ownerAddr][spender];
    }

    function approve(address spender, uint256 amount) public override whenNotPaused returns (bool) {
        _approve(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address sender, address recipient, uint256 amount)
        public
        override
        whenNotPaused
        returns (bool)
    {
        uint256 currentAllowance = _allowances[sender][msg.sender];
        require(currentAllowance >= amount, "USUAL: transfer amount exceeds allowance");
        _approve(sender, msg.sender, currentAllowance - amount);
        _transfer(sender, recipient, amount);
        return true;
    }

    // =============================================================
    // USUALx LIQUID STAKING & lUSUALx TIME-LOCKED REVENUE SHARING
    // =============================================================

    /**
     * @dev Returns the exchange rate between USUALx and staked USUAL (scaled by 1e6)
     */
    function getUsualXExchangeRate() public view returns (uint256) {
        if (totalUsualXShares == 0 || totalStakedUsual == 0) {
            return 1e6;
        }
        return (totalStakedUsual * 1e6) / totalUsualXShares;
    }

    /**
     * @dev Stake liquid $USUAL into USUALx (10% base APY + auto-compounding exit fees)
     */
    function stakeToUsualX(uint256 usualAmount) public whenNotPaused returns (uint256 sharesMinted) {
        require(usualAmount > 0, "Amount must be > 0");
        _transfer(msg.sender, address(this), usualAmount);

        if (totalUsualXShares == 0 || totalStakedUsual == 0) {
            sharesMinted = usualAmount;
        } else {
            sharesMinted = (usualAmount * totalUsualXShares) / totalStakedUsual;
        }

        totalStakedUsual += usualAmount;
        totalUsualXShares += sharesMinted;
        usualXBalance[msg.sender] += sharesMinted;

        emit UsualStaked(msg.sender, usualAmount, sharesMinted);
    }

    /**
     * @dev Unstake USUALx back to liquid $USUAL.
     *      Applies the Usual Protocol 10% unstake fee split:
     *      - 1/3 burned permanently (deflationary)
     *      - 1/3 remains in the staking pool for remaining USUALx holders
     *      - 1/3 sent to DAO Treasury
     */
    function unstakeFromUsualX(uint256 usualXShares) external whenNotPaused returns (uint256 netUsualOut) {
        require(usualXShares > 0 && usualXBalance[msg.sender] >= usualXShares, "Insufficient USUALx");

        uint256 grossUsual = (usualXShares * totalStakedUsual) / totalUsualXShares;
        usualXBalance[msg.sender] -= usualXShares;
        totalUsualXShares -= usualXShares;

        uint256 fee = (grossUsual * unstakeExitFeeBps) / 10000;
        uint256 burnShare = fee / 3;
        uint256 treasuryShare = fee / 3;
        uint256 stakerShare = fee - burnShare - treasuryShare;

        netUsualOut = grossUsual - fee;
        // stakerShare stays in totalStakedUsual to increase value of remaining USUALx shares
        totalStakedUsual = totalStakedUsual - grossUsual + stakerShare;

        if (burnShare > 0) {
            _burn(address(this), burnShare);
        }
        if (treasuryShare > 0) {
            _transfer(address(this), daoTreasury, treasuryShare);
        }
        _transfer(address(this), msg.sender, netUsualOut);

        emit UsualUnstaked(msg.sender, usualXShares, netUsualOut, burnShare);
    }

    /**
     * @dev Lock $USUAL into lUSUALx for 30, 90, 180, or 365 days to earn up to 27% APY & 90% Revenue Switch
     */
    function lockUsualX(uint256 usualAmount, uint256 durationDays) external whenNotPaused returns (uint256 lockIndex) {
        require(usualAmount > 0, "Amount must be > 0");
        uint256 shares = stakeToUsualX(usualAmount);
        usualXBalance[msg.sender] -= shares;

        uint256 multiplierBps = 12000; // 30d -> 1.2x (12% APY)
        if (durationDays >= 365) {
            multiplierBps = 27000; // 365d -> 2.7x (27% APY)
        } else if (durationDays >= 180) {
            multiplierBps = 18000; // 180d -> 1.8x (18% APY)
        } else if (durationDays >= 90) {
            multiplierBps = 14000; // 90d -> 1.4x (14% APY)
        }

        uint256 weighted = (shares * multiplierBps) / 10000;
        totalWeightedLockedShares += weighted;

        userLocks[msg.sender].push(
            LockPosition({
                usualAmount: usualAmount,
                usualXShares: shares,
                weightedShares: weighted,
                lockDuration: durationDays * 1 days,
                unlockTimestamp: block.timestamp + (durationDays * 1 days),
                multiplierBps: multiplierBps,
                rewardDebt: (weighted * accRevenuePerWeightedShare) / 1e12,
                claimedRevenueUSD: 0,
                active: true
            })
        );

        lockIndex = userLocks[msg.sender].length - 1;
        emit UsualLocked(msg.sender, lockIndex, usualAmount, durationDays, multiplierBps);
    }

    /**
     * @dev Weekly Revenue Switch: distributes RWA Treasury yield in FTUSDT/USD0
     *      90% to lUSUALx / USUALx lockers, 10% to DAO Treasury.
     */
    function distributeWeeklyRevenue(uint256 ftusdtRevenueAmount) external whenNotPaused {
        require(ftusdtRevenueAmount > 0, "Revenue must be > 0");
        require(ftusdt.transferFrom(msg.sender, address(this), ftusdtRevenueAmount), "Revenue transfer failed");

        uint256 communityShare = (ftusdtRevenueAmount * COMMUNITY_REVENUE_BPS) / 10000;
        uint256 treasuryShare = ftusdtRevenueAmount - communityShare;

        if (treasuryShare > 0) {
            require(ftusdt.transfer(daoTreasury, treasuryShare), "Treasury transfer failed");
        }

        if (totalWeightedLockedShares > 0) {
            accRevenuePerWeightedShare += (communityShare * 1e12) / totalWeightedLockedShares;
        }

        totalRevenueDistributedUSD += ftusdtRevenueAmount;
        emit WeeklyRevenueDistributed(ftusdtRevenueAmount, communityShare, treasuryShare);
    }

    /**
     * @dev View pending USD0 / FTUSDT revenue for a specific lUSUALx lock position
     */
    function pendingRevenueUSD(address user, uint256 lockIndex) public view returns (uint256) {
        if (lockIndex >= userLocks[user].length) return 0;
        LockPosition memory pos = userLocks[user][lockIndex];
        if (!pos.active) return 0;
        uint256 accumulated = (pos.weightedShares * accRevenuePerWeightedShare) / 1e12;
        if (accumulated <= pos.rewardDebt) return 0;
        return accumulated - pos.rewardDebt;
    }

    /**
     * @dev Claim accrued weekly USD0 / FTUSDT revenue for a lock position
     */
    function claimRevenue(uint256 lockIndex) public whenNotPaused returns (uint256 pending) {
        require(lockIndex < userLocks[msg.sender].length, "Invalid lock index");
        LockPosition storage pos = userLocks[msg.sender][lockIndex];
        require(pos.active, "Lock inactive");

        pending = pendingRevenueUSD(msg.sender, lockIndex);
        pos.rewardDebt = (pos.weightedShares * accRevenuePerWeightedShare) / 1e12;

        if (pending > 0) {
            pos.claimedRevenueUSD += pending;
            require(ftusdt.transfer(msg.sender, pending), "Revenue payout failed");
            emit RevenueClaimed(msg.sender, lockIndex, pending);
        }
    }

    /**
     * @dev Unlock expired lUSUALx position back into USUALx shares and claim pending USD0 revenue
     */
    function unlockUsualX(uint256 lockIndex) external whenNotPaused {
        require(lockIndex < userLocks[msg.sender].length, "Invalid lock index");
        LockPosition storage pos = userLocks[msg.sender][lockIndex];
        require(pos.active, "Already unlocked");
        require(block.timestamp >= pos.unlockTimestamp, "Lock period still active");

        claimRevenue(lockIndex);

        pos.active = false;
        totalWeightedLockedShares -= pos.weightedShares;
        usualXBalance[msg.sender] += pos.usualXShares;

        emit UsualUnlocked(msg.sender, lockIndex, pos.usualXShares);
    }

    /**
     * @dev Disinflationary mint called by UsualRWAEngine when users mint or claim bFTUSDT rewards
     */
    function mintRewardFromEngine(address recipient, uint256 amount) external onlyRWAEngineOrOwner {
        _mint(recipient, amount);
    }

    /**
     * @dev Burn $USUAL to unlock bFTUSDT at 1:1 parity prior to the 4-year maturity date
     */
    function burnForEarlyBondRedemption(address holder, uint256 amount) external onlyRWAEngineOrOwner {
        _burn(holder, amount);
        emit BurnedForBondRedemption(holder, amount);
    }

    function getUserLockCount(address user) external view returns (uint256) {
        return userLocks[user].length;
    }

    // =============================================================
    // INTERNAL HELPERS
    // =============================================================

    function _transfer(address sender, address recipient, uint256 amount) internal {
        require(sender != address(0) && recipient != address(0), "USUAL: zero address");
        require(_balances[sender] >= amount, "USUAL: transfer exceeds balance");
        _balances[sender] -= amount;
        _balances[recipient] += amount;
        emit Transfer(sender, recipient, amount);
    }

    function _mint(address account, uint256 amount) internal {
        require(account != address(0), "USUAL: mint to zero address");
        _totalSupply += amount;
        _balances[account] += amount;
        emit Transfer(address(0), account, amount);
    }

    function _burn(address account, uint256 amount) internal {
        require(account != address(0), "USUAL: burn from zero address");
        require(_balances[account] >= amount, "USUAL: burn exceeds balance");
        _balances[account] -= amount;
        _totalSupply -= amount;
        totalBurned += amount;
        emit Transfer(account, address(0), amount);
    }

    function _approve(address ownerAddr, address spender, uint256 amount) internal {
        require(ownerAddr != address(0) && spender != address(0), "USUAL: zero address");
        _allowances[ownerAddr][spender] = amount;
        emit Approval(ownerAddr, spender, amount);
    }
}

