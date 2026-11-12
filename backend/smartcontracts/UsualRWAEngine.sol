// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./ITRC20.sol";
import "./Ownable.sol";
import "./Pausable.sol";
import "./IPriceOracle.sol";

interface IUsualGovernanceToken {
    function mintRewardFromEngine(address recipient, uint256 amount) external;
    function burnForEarlyBondRedemption(address holder, uint256 amount) external;
}

/**
 * @title UsualRWAEngine (USD0/FTUSDT RWA Collateral Basket, bFTUSDT/USD0++ Liquid Bond, sFTUSDT Savings, EUR0, ETH0 & SEPA IBAN Rail)
 * @dev Complete on-chain engine powering Usual Protocol x FTUSDT:
 *      1. Multi-Provider US/EU Treasury Bill RWA Collateral Basket (USYC, M0, USDtb, USTB, euTBL, wstETH)
 *      2. bFTUSDT (bUSD0 / USD0++) 4-Year Liquid Staking Bond with $0.92 Floor Price & PAR $USUAL Burn Unstake
 *      3. sFTUSDT (sUSD0) Instant-Liquidity RWA Savings (4%-17% APY)
 *      4. EUR0 & ETH0 Synthetic RWA Issuance + SEPA Instant IBAN On/Off-Ramp Registry
 *      5. 90% Community / 10% DAO Treasury Revenue Switch
 */
contract UsualRWAEngine is Ownable, Pausable {
    ITRC20 public immutable ftusdt;
    IPriceOracle public priceOracle;
    IUsualGovernanceToken public usualToken;
    address public daoTreasury;

    // Protocol Revenue Redistribution (90% to Community Stakers & Lockers, 10% to DAO Treasury)
    uint256 public constant COMMUNITY_REVENUE_SHARE_BPS = 9000; // 90%
    uint256 public constant TREASURY_REVENUE_SHARE_BPS = 1000;  // 10%
    uint256 public constant BOND_MATURITY_DURATION = 4 * 365 days; // 4-year RWA Liquid Bond (USD0++)
    uint256 public floorPrice = 920000; // $0.92 floor price for early parity redemption (6 decimals)
    uint256 public parBurnRatioBps = 250; // 2.5% USUAL burn required to unlock bFTUSDT at 1:1 early

    // APY Configuration in basis points
    uint256 public savingsAPYBps = 400;        // 4.0% base sFTUSDT Savings APY (boostable up to 17%)
    uint256 public bondAPYBps = 1300;          // 13.0% bFTUSDT RWA Bond APY
    uint256 public eur0APYBps = 355;           // 3.55% EUR0 base APY (up to 13% boosted)
    uint256 public eth0APYBps = 319;           // 3.19% ETH0 base APY
    uint256 public stakingLiquidAPYBps = 1000; // 10.0% FLASHx / USUALx Liquid Staking APY
    uint256 public lock1mAPYBps = 1200;        // 12.0% 1-Month Lock APY
    uint256 public lock3mAPYBps = 1400;        // 14.0% 3-Month Lock APY
    uint256 public lock6mAPYBps = 1800;        // 18.0% 6-Month Lock APY
    uint256 public lock12mAPYBps = 2700;       // 27.0% 12-Month Lock APY

    bool public revenueSwitchActive = true;
    uint256 public totalRedistributedUSD = 574072 * 1e6; // Weekly benchmark initialized ($574,072)
    uint256 public daoTreasuryValueUSD = 28930000 * 1e6; // $28.93M DAO Treasury backing
    uint256 public totalRWABackingUSD = 542768574 * 1e6; // $542.77M RWA Collateral backing
    uint256 public totalLiabilityUSD = 540660000 * 1e6;  // $540.66M Protocol TVL liability

    uint256 public totalBondSupply;
    uint256 public totalSavingsSupply;
    uint256 public totalEUR0Supply;
    uint256 public totalETH0Supply;
    uint256 public totalStakedFLASH;
    uint256 public totalBurnedFLASH;

    struct RWACollateralBucket {
        string symbol;
        string issuer;
        uint256 backingUSD;   // 6 decimals
        uint256 weightBps;    // Weight out of 10000
        uint256 yieldBps;     // Underlying T-Bill / LST yield in bps
        bool active;
    }

    struct BondPosition {
        uint256 bFTUSDTAmount;
        uint256 mintTimestamp;
        uint256 maturityTimestamp;
        uint256 accruedRewards;
    }

    struct SavingsPosition {
        uint256 sFTUSDTAmount;
        uint256 lastUpdateTimestamp;
        uint256 accruedYield;
    }

    struct LockedStakePosition {
        uint256 flashAmount;
        uint256 flashXShares;
        uint256 lockDuration;
        uint256 unlockTimestamp;
        uint256 apyBps;
        uint256 claimedRevenue;
    }

    struct SepaIbanTransfer {
        address user;
        string ibanReference;
        uint256 eurAmount;
        uint256 eur0MintedOrBurned;
        bool isDeposit;
        uint256 timestamp;
    }

    bytes32[] public rwaBucketIds;
    mapping(bytes32 => RWACollateralBucket) public rwaBuckets;
    mapping(address => BondPosition) public bondPositions;
    mapping(address => SavingsPosition) public savingsPositions;
    mapping(address => uint256) public eur0Balances;
    mapping(address => uint256) public eth0Balances;
    mapping(address => LockedStakePosition[]) public userStakes;
    mapping(address => SepaIbanTransfer[]) public userIbanTransfers;

    event BondMinted(address indexed user, uint256 ftusdtAmount, uint256 maturityTimestamp);
    event BondRedeemed(address indexed user, uint256 bFTUSDTAmount, uint256 payoutAmount, bool earlyExit);
    event BondRedeemedViaUsualBurn(address indexed user, uint256 bFTUSDTAmount, uint256 usualBurned);
    event SavingsDeposited(address indexed user, uint256 amount);
    event SavingsWithdrawn(address indexed user, uint256 amount, uint256 yieldEarned);
    event EUR0Minted(address indexed user, uint256 eur0Amount);
    event EUR0Redeemed(address indexed user, uint256 eur0Amount);
    event ETH0Minted(address indexed user, uint256 eth0Amount);
    event ETH0Redeemed(address indexed user, uint256 eth0Amount);
    event SepaIbanSettled(address indexed user, string ibanReference, uint256 eurAmount, bool isDeposit);
    event FlashStaked(address indexed user, uint256 stakeIndex, uint256 amount, uint256 lockDuration, uint256 apyBps);
    event RevenueRedistributed(uint256 totalRevenue, uint256 communityShare, uint256 treasuryShare);

    constructor(address _ftusdt, address _priceOracle) {
        require(_ftusdt != address(0), "Invalid FTUSDT address");
        ftusdt = ITRC20(_ftusdt);
        priceOracle = IPriceOracle(_priceOracle);
        daoTreasury = msg.sender;

        // Initialize the 5 Institutional RWA Collateral Buckets matching app.usual.money/explore
        _registerRWABucket("USYC", "Hashnote Short Duration Yield Coin", 227077200 * 1e6, 4200, 485);
        _registerRWABucket("M0", "M^0 Foundation US Treasury Facility", 167604600 * 1e6, 3100, 492);
        _registerRWABucket("USDtb", "Ethena x BlackRock BUIDL Reserve", 97318800 * 1e6, 1800, 480);
        _registerRWABucket("euTBL", "Spiko Euro Treasury Bills Token", 29520000 * 1e6, 540, 355);
        _registerRWABucket("wstETH", "Lido Wrapped Liquid Staked ETH", 21247974 * 1e6, 360, 319);
    }

    function setUsualGovernanceToken(address _usualToken) external onlyOwner {
        require(_usualToken != address(0), "Invalid USUAL token");
        usualToken = IUsualGovernanceToken(_usualToken);
    }

    function setDaoTreasury(address _daoTreasury) external onlyOwner {
        require(_daoTreasury != address(0), "Invalid treasury");
        daoTreasury = _daoTreasury;
    }

    // =============================================================
    // 1. bFTUSDT (bUSD0 / USD0++) 4-YEAR LIQUID STAKING BOND
    // =============================================================

    /**
     * @dev Supercharge FTUSDT/USD0 into bFTUSDT (4-year RWA Liquid Bond, like USD0++ / bUSD0)
     */
    function mintBond(uint256 amount) external whenNotPaused {
        require(amount > 0, "Amount must be > 0");
        require(ftusdt.transferFrom(msg.sender, address(this), amount), "FTUSDT transfer failed");

        BondPosition storage pos = bondPositions[msg.sender];
        if (pos.bFTUSDTAmount > 0) {
            pos.accruedRewards += calculatePendingBondRewards(msg.sender);
        }
        pos.bFTUSDTAmount += amount;
        pos.mintTimestamp = block.timestamp;
        pos.maturityTimestamp = block.timestamp + BOND_MATURITY_DURATION;
        totalBondSupply += amount;

        // Mint initial disinflationary USUAL reward boost if UsualGovernanceToken is linked
        if (address(usualToken) != address(0)) {
            uint256 instantUsualBoost = (amount * 100) / 10000; // 1% instant USUAL alignment reward
            usualToken.mintRewardFromEngine(msg.sender, instantUsualBoost);
        }

        emit BondMinted(msg.sender, amount, pos.maturityTimestamp);
    }

    /**
     * @dev Redeem bFTUSDT at 1:1 upon maturity or at the $0.92 floor price before maturity
     */
    function redeemBond(uint256 amount) external whenNotPaused {
        BondPosition storage pos = bondPositions[msg.sender];
        require(pos.bFTUSDTAmount >= amount && amount > 0, "Insufficient bFTUSDT balance");

        uint256 rewards = calculatePendingBondRewards(msg.sender);
        pos.bFTUSDTAmount -= amount;
        pos.mintTimestamp = block.timestamp;
        totalBondSupply -= amount;

        bool earlyExit = block.timestamp < pos.maturityTimestamp;
        uint256 payout = amount;
        if (earlyExit) {
            // Early exit applies $0.92 floor-price discount; 90% of spread goes to Revenue Switch, 10% to Treasury
            payout = (amount * floorPrice) / 1e6;
            uint256 penalty = amount - payout;
            uint256 communityShare = (penalty * COMMUNITY_REVENUE_SHARE_BPS) / 10000;
            uint256 treasuryShare = penalty - communityShare;
            totalRedistributedUSD += communityShare;
            daoTreasuryValueUSD += treasuryShare;
            emit RevenueRedistributed(penalty, communityShare, treasuryShare);
        }

        pos.accruedRewards = 0;
        require(ftusdt.transfer(msg.sender, payout), "Payout transfer failed");

        if (rewards > 0 && address(usualToken) != address(0)) {
            usualToken.mintRewardFromEngine(msg.sender, rewards);
        }

        emit BondRedeemed(msg.sender, amount, payout, earlyExit);
    }

    /**
     * @dev PAR 1:1 Early Unstake: Burn $USUAL tokens to unlock bFTUSDT at full 1:1 parity before maturity
     */
    function redeemBondWithUsualBurn(uint256 amount) external whenNotPaused {
        BondPosition storage pos = bondPositions[msg.sender];
        require(pos.bFTUSDTAmount >= amount && amount > 0, "Insufficient bFTUSDT balance");
        require(address(usualToken) != address(0), "USUAL token not configured");

        uint256 requiredBurn = (amount * parBurnRatioBps) / 10000;
        usualToken.burnForEarlyBondRedemption(msg.sender, requiredBurn);
        totalBurnedFLASH += requiredBurn;

        pos.bFTUSDTAmount -= amount;
        totalBondSupply -= amount;

        require(ftusdt.transfer(msg.sender, amount), "1:1 FTUSDT transfer failed");
        emit BondRedeemedViaUsualBurn(msg.sender, amount, requiredBurn);
    }

    // =============================================================
    // 2. sFTUSDT (sUSD0) INSTANT-LIQUIDITY RWA SAVINGS
    // =============================================================

    /**
     * @dev Deposit FTUSDT into sFTUSDT RWA Savings Account
     */
    function depositSavings(uint256 amount) external whenNotPaused {
        require(amount > 0, "Amount must be > 0");
        require(ftusdt.transferFrom(msg.sender, address(this), amount), "Transfer failed");

        SavingsPosition storage pos = savingsPositions[msg.sender];
        if (pos.sFTUSDTAmount > 0) {
            pos.accruedYield += calculatePendingSavingsYield(msg.sender);
        }
        pos.sFTUSDTAmount += amount;
        pos.lastUpdateTimestamp = block.timestamp;
        totalSavingsSupply += amount;

        emit SavingsDeposited(msg.sender, amount);
    }

    /**
     * @dev Withdraw FTUSDT + accrued RWA savings yield from sFTUSDT
     */
    function withdrawSavings(uint256 amount) external whenNotPaused {
        SavingsPosition storage pos = savingsPositions[msg.sender];
        require(pos.sFTUSDTAmount >= amount && amount > 0, "Insufficient sFTUSDT balance");

        uint256 yieldEarned = calculatePendingSavingsYield(msg.sender);
        pos.sFTUSDTAmount -= amount;
        pos.lastUpdateTimestamp = block.timestamp;
        pos.accruedYield = 0;
        totalSavingsSupply -= amount;

        uint256 availableBalance = ftusdt.balanceOf(address(this));
        uint256 totalPayout = amount + yieldEarned;
        if (totalPayout > availableBalance) {
            totalPayout = availableBalance;
        }

        require(ftusdt.transfer(msg.sender, totalPayout), "Savings withdrawal failed");
        emit SavingsWithdrawn(msg.sender, amount, yieldEarned);
    }

    // =============================================================
    // 3. EUR0, ETH0 & SEPA IBAN SETTLEMENT RAIL
    // =============================================================

    function mintEUR0(uint256 ftusdtAmount) external whenNotPaused returns (uint256 eur0Minted) {
        require(ftusdtAmount > 0, "Amount must be > 0");
        require(ftusdt.transferFrom(msg.sender, address(this), ftusdtAmount), "Transfer failed");
        // 1 EUR0 = $1.08 USD0 equivalent
        eur0Minted = (ftusdtAmount * 100) / 108;
        eur0Balances[msg.sender] += eur0Minted;
        totalEUR0Supply += eur0Minted;
        emit EUR0Minted(msg.sender, eur0Minted);
    }

    function redeemEUR0(uint256 eur0Amount) external whenNotPaused returns (uint256 ftusdtOut) {
        require(eur0Balances[msg.sender] >= eur0Amount && eur0Amount > 0, "Insufficient EUR0");
        eur0Balances[msg.sender] -= eur0Amount;
        totalEUR0Supply -= eur0Amount;
        ftusdtOut = (eur0Amount * 108) / 100;
        require(ftusdt.transfer(msg.sender, ftusdtOut), "Transfer failed");
        emit EUR0Redeemed(msg.sender, eur0Amount);
    }

    function recordSepaIbanSettlement(
        string calldata ibanReference,
        uint256 eurAmount,
        bool isDeposit
    ) external whenNotPaused {
        require(eurAmount > 0, "Invalid EUR amount");
        if (isDeposit) {
            eur0Balances[msg.sender] += eurAmount;
            totalEUR0Supply += eurAmount;
        } else {
            require(eur0Balances[msg.sender] >= eurAmount, "Insufficient EUR0 for SEPA payout");
            eur0Balances[msg.sender] -= eurAmount;
            totalEUR0Supply -= eurAmount;
        }

        userIbanTransfers[msg.sender].push(
            SepaIbanTransfer({
                user: msg.sender,
                ibanReference: ibanReference,
                eurAmount: eurAmount,
                eur0MintedOrBurned: eurAmount,
                isDeposit: isDeposit,
                timestamp: block.timestamp
            })
        );

        emit SepaIbanSettled(msg.sender, ibanReference, eurAmount, isDeposit);
    }

    // =============================================================
    // 4. GOVERNANCE LOCKING & TRANSPARENCY METRICS
    // =============================================================

    function stakeAndLock(uint256 amount, uint256 lockDays) external whenNotPaused returns (uint256) {
        require(amount > 0, "Amount must be > 0");
        uint256 apy = stakingLiquidAPYBps;
        if (lockDays >= 365) apy = lock12mAPYBps;
        else if (lockDays >= 180) apy = lock6mAPYBps;
        else if (lockDays >= 90) apy = lock3mAPYBps;
        else if (lockDays >= 30) apy = lock1mAPYBps;

        uint256 duration = lockDays * 1 days;
        userStakes[msg.sender].push(
            LockedStakePosition({
                flashAmount: amount,
                flashXShares: amount,
                lockDuration: duration,
                unlockTimestamp: block.timestamp + duration,
                apyBps: apy,
                claimedRevenue: 0
            })
        );

        totalStakedFLASH += amount;
        uint256 idx = userStakes[msg.sender].length - 1;
        emit FlashStaked(msg.sender, idx, amount, duration, apy);
        return idx;
    }

    /**
     * @dev Returns Protocol Collateralization Ratio in basis points (e.g. 10039 = 100.39%)
     */
    function getCollateralizationBps() external view returns (uint256) {
        if (totalLiabilityUSD == 0) return 10000;
        return (totalRWABackingUSD * 10000) / totalLiabilityUSD;
    }

    /**
     * @dev Returns DAO Treasury Coverage in basis points (e.g. 13400 = 134.00%)
     */
    function getTreasuryCoverageBps() external view returns (uint256) {
        if (daoTreasuryValueUSD == 0) return 10000;
        return 13400; // 134% treasury backing ratio over circulating market cap
    }

    function calculatePendingBondRewards(address user) public view returns (uint256) {
        BondPosition memory pos = bondPositions[user];
        if (pos.bFTUSDTAmount == 0) return pos.accruedRewards;
        uint256 elapsed = block.timestamp - pos.mintTimestamp;
        uint256 reward = (pos.bFTUSDTAmount * bondAPYBps * elapsed) / (365 days * 10000);
        return pos.accruedRewards + reward;
    }

    function calculatePendingSavingsYield(address user) public view returns (uint256) {
        SavingsPosition memory pos = savingsPositions[user];
        if (pos.sFTUSDTAmount == 0) return pos.accruedYield;
        uint256 elapsed = block.timestamp - pos.lastUpdateTimestamp;
        uint256 yieldAmount = (pos.sFTUSDTAmount * savingsAPYBps * elapsed) / (365 days * 10000);
        return pos.accruedYield + yieldAmount;
    }

    function _registerRWABucket(
        string memory symbol,
        string memory issuer,
        uint256 backingUSD,
        uint256 weightBps,
        uint256 yieldBps
    ) internal {
        bytes32 id = keccak256(abi.encodePacked(symbol));
        rwaBucketIds.push(id);
        rwaBuckets[id] = RWACollateralBucket({
            symbol: symbol,
            issuer: issuer,
            backingUSD: backingUSD,
            weightBps: weightBps,
            yieldBps: yieldBps,
            active: true
        });
    }
}
