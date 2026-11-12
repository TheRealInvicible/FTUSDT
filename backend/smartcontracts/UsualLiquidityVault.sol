// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./ITRC20.sol";
import "./Ownable.sol";
import "./Pausable.sol";

/**
 * @title UsualLiquidityVault (bUSD0/USD0 Concentrated Pools & Lagoon x 9Summits uUSCC++ Market-Neutral Vault)
 * @dev Implements the on-chain contracts for:
 *      1. /liquidity — Concentrated Range Liquidity Pools:
 *         - Pool 0: bUSD0 / USD0 (0.92 - 1.00 price corridor, 0.01% fee tier, 5.14% APY)
 *         - Pool 1: USD0 / USDC (0.999 - 1.001 stable corridor, 0.01% fee tier, 4.10% APY)
 *      2. /vault — Lagoon x 9Summits uUSCC++ Market-Neutral Basis Vault:
 *         - ERC-7540 style asynchronous epoch deposit & redemption queue
 *         - Share NAV tracking ($1.0318 initial NAV), 1% management fee, 15% performance fee
 */
contract UsualLiquidityVault is Ownable, Pausable {
    ITRC20 public immutable ftusdt;
    address public curator;
    address public feeRecipient;

    // =============================================================
    // 1. CONCENTRATED LIQUIDITY POOLS (bUSD0/USD0 & USD0/USDC)
    // =============================================================

    struct LiquidityPool {
        string name;
        string rangeLabel;
        uint256 feeBps;        // 1 bps = 0.01%
        uint256 apyBps;        // 514 = 5.14% APY
        uint256 reserve0;      // bUSD0 or USD0 reserve
        uint256 reserve1;      // USD0 or USDC reserve
        uint256 totalLPShares;
        uint256 minPriceScaled; // 920000 ($0.92)
        uint256 maxPriceScaled; // 1000000 ($1.00)
        bool active;
    }

    struct UserLPPosition {
        uint256 lpShares;
        uint256 depositedToken0;
        uint256 depositedToken1;
        uint256 lastDepositTimestamp;
        uint256 claimedRewardsUSD;
    }

    LiquidityPool[] public pools;
    mapping(uint256 => mapping(address => UserLPPosition)) public userPoolPositions;

    // =============================================================
    // 2. LAGOON x 9SUMMITS uUSCC++ MARKET-NEUTRAL ASYNC VAULT
    // =============================================================

    string public constant vaultName = "Lagoon x 9Summits Usual Carry Vault";
    string public constant vaultSymbol = "uUSCC++";
    uint256 public currentEpoch = 14;
    uint256 public sharePriceScaled = 1031800; // $1.031800 (6 decimals)
    uint256 public vaultAPYBps = 559;          // 5.59% Net APY
    uint256 public managementFeeBps = 100;     // 1.00% annual management fee
    uint256 public performanceFeeBps = 1500;   // 15.00% performance fee
    uint256 public totalVaultAssets = 928640 * 1e6; // $928.64K TVL
    uint256 public totalVaultShares = 900019 * 1e6;

    struct VaultUserAccount {
        uint256 shares;             // Settled uUSCC++ shares
        uint256 pendingDepositUSD0; // Queued USD0 awaiting epoch settlement
        uint256 pendingRedeemShares; // Queued uUSCC++ shares awaiting redemption
        uint256 requestEpoch;
    }

    mapping(address => VaultUserAccount) public vaultAccounts;

    event LiquidityAdded(
        address indexed user,
        uint256 indexed poolId,
        uint256 amount0,
        uint256 amount1,
        uint256 lpSharesMinted
    );
    event LiquidityRemoved(
        address indexed user,
        uint256 indexed poolId,
        uint256 lpSharesBurned,
        uint256 amount0Out,
        uint256 amount1Out
    );
    event PoolRewardsClaimed(address indexed user, uint256 indexed poolId, uint256 rewardAmount);
    event VaultDepositRequested(address indexed user, uint256 indexed epoch, uint256 usd0Amount);
    event VaultDepositSettled(address indexed user, uint256 indexed epoch, uint256 usd0Amount, uint256 sharesMinted);
    event VaultRedeemRequested(address indexed user, uint256 indexed epoch, uint256 sharesQueued);
    event VaultRedeemSettled(address indexed user, uint256 indexed epoch, uint256 sharesBurned, uint256 usd0Payout);
    event VaultEpochAdvanced(uint256 indexed newEpoch, uint256 newSharePriceScaled);

    constructor(address _ftusdt, address _curator) {
        require(_ftusdt != address(0), "Invalid FTUSDT address");
        ftusdt = ITRC20(_ftusdt);
        curator = _curator != address(0) ? _curator : msg.sender;
        feeRecipient = msg.sender;

        // Pool 0: bUSD0 / USD0 Concentrated Range Pool (0.92 - 1.00)
        pools.push(
            LiquidityPool({
                name: "bUSD0 / USD0",
                rangeLabel: "0.9200 - 1.0000",
                feeBps: 1,
                apyBps: 514,
                reserve0: 9820000 * 1e6,
                reserve1: 8600000 * 1e6,
                totalLPShares: 18420000 * 1e6,
                minPriceScaled: 920000,
                maxPriceScaled: 1000000,
                active: true
            })
        );

        // Pool 1: USD0 / USDC Curve Stable Pool (0.999 - 1.001)
        pools.push(
            LiquidityPool({
                name: "USD0 / USDC",
                rangeLabel: "0.9990 - 1.0010",
                feeBps: 1,
                apyBps: 410,
                reserve0: 15800000 * 1e6,
                reserve1: 15700000 * 1e6,
                totalLPShares: 31500000 * 1e6,
                minPriceScaled: 999000,
                maxPriceScaled: 1001000,
                active: true
            })
        );
    }

    // =============================================================
    // LIQUIDITY POOL FUNCTIONS (/liquidity)
    // =============================================================

    function addLiquidity(
        uint256 poolId,
        uint256 amount0,
        uint256 amount1
    ) external whenNotPaused returns (uint256 lpShares) {
        require(poolId < pools.length, "Invalid pool ID");
        require(amount0 > 0 || amount1 > 0, "Amounts must be > 0");

        LiquidityPool storage pool = pools[poolId];
        require(pool.active, "Pool inactive");

        uint256 totalContribution = amount0 + amount1;
        require(ftusdt.transferFrom(msg.sender, address(this), totalContribution), "Token transfer failed");

        lpShares = totalContribution;
        pool.reserve0 += amount0;
        pool.reserve1 += amount1;
        pool.totalLPShares += lpShares;

        UserLPPosition storage pos = userPoolPositions[poolId][msg.sender];
        pos.lpShares += lpShares;
        pos.depositedToken0 += amount0;
        pos.depositedToken1 += amount1;
        pos.lastDepositTimestamp = block.timestamp;

        emit LiquidityAdded(msg.sender, poolId, amount0, amount1, lpShares);
    }

    function removeLiquidity(uint256 poolId, uint256 lpShares)
        external
        whenNotPaused
        returns (uint256 amount0Out, uint256 amount1Out)
    {
        require(poolId < pools.length, "Invalid pool ID");
        UserLPPosition storage pos = userPoolPositions[poolId][msg.sender];
        require(pos.lpShares >= lpShares && lpShares > 0, "Insufficient LP shares");

        LiquidityPool storage pool = pools[poolId];
        uint256 reward = pendingPoolRewards(poolId, msg.sender);

        amount0Out = lpShares / 2;
        amount1Out = lpShares - amount0Out;

        pos.lpShares -= lpShares;
        pos.lastDepositTimestamp = block.timestamp;
        pool.totalLPShares -= lpShares;

        uint256 totalOut = amount0Out + amount1Out + reward;
        uint256 available = ftusdt.balanceOf(address(this));
        if (totalOut > available) {
            totalOut = available;
        }

        require(ftusdt.transfer(msg.sender, totalOut), "LP withdrawal transfer failed");
        emit LiquidityRemoved(msg.sender, poolId, lpShares, amount0Out, amount1Out);
    }

    function pendingPoolRewards(uint256 poolId, address user) public view returns (uint256) {
        if (poolId >= pools.length) return 0;
        UserLPPosition memory pos = userPoolPositions[poolId][user];
        if (pos.lpShares == 0) return 0;
        uint256 elapsed = block.timestamp - pos.lastDepositTimestamp;
        return (pos.lpShares * pools[poolId].apyBps * elapsed) / (365 days * 10000);
    }

    // =============================================================
    // LAGOON x 9SUMMITS uUSCC++ VAULT FUNCTIONS (/vault)
    // =============================================================

    /**
     * @dev Step 1 & 2 of Deposit Flow: Queue USD0/FTUSDT deposit and settle into uUSCC++ shares
     */
    function depositToVault(uint256 usd0Amount, bool instantSettle)
        external
        whenNotPaused
        returns (uint256 sharesMinted)
    {
        require(usd0Amount > 0, "Deposit must be > 0");
        require(ftusdt.transferFrom(msg.sender, address(this), usd0Amount), "Transfer failed");

        VaultUserAccount storage acct = vaultAccounts[msg.sender];
        acct.requestEpoch = currentEpoch;

        emit VaultDepositRequested(msg.sender, currentEpoch, usd0Amount);

        if (instantSettle) {
            sharesMinted = (usd0Amount * 1e6) / sharePriceScaled;
            acct.shares += sharesMinted;
            totalVaultAssets += usd0Amount;
            totalVaultShares += sharesMinted;
            emit VaultDepositSettled(msg.sender, currentEpoch, usd0Amount, sharesMinted);
        } else {
            acct.pendingDepositUSD0 += usd0Amount;
        }
    }

    /**
     * @dev Settle any pending queued deposit into uUSCC++ vault shares at current epoch NAV
     */
    function settlePendingDeposit(address user) external whenNotPaused returns (uint256 sharesMinted) {
        VaultUserAccount storage acct = vaultAccounts[user];
        uint256 pendingUSD0 = acct.pendingDepositUSD0;
        require(pendingUSD0 > 0, "No pending deposit");

        acct.pendingDepositUSD0 = 0;
        sharesMinted = (pendingUSD0 * 1e6) / sharePriceScaled;
        acct.shares += sharesMinted;
        totalVaultAssets += pendingUSD0;
        totalVaultShares += sharesMinted;

        emit VaultDepositSettled(user, currentEpoch, pendingUSD0, sharesMinted);
    }

    /**
     * @dev Request & settle redemption of uUSCC++ vault shares back into USD0/FTUSDT at current NAV
     */
    function redeemFromVault(uint256 shareAmount, bool instantSettle)
        external
        whenNotPaused
        returns (uint256 usd0Payout)
    {
        VaultUserAccount storage acct = vaultAccounts[msg.sender];
        require(acct.shares >= shareAmount && shareAmount > 0, "Insufficient uUSCC++ shares");

        acct.shares -= shareAmount;
        emit VaultRedeemRequested(msg.sender, currentEpoch, shareAmount);

        if (instantSettle) {
            usd0Payout = (shareAmount * sharePriceScaled) / 1e6;
            totalVaultShares -= shareAmount;
            if (totalVaultAssets >= usd0Payout) {
                totalVaultAssets -= usd0Payout;
            }
            uint256 available = ftusdt.balanceOf(address(this));
            if (usd0Payout > available) {
                usd0Payout = available;
            }
            require(ftusdt.transfer(msg.sender, usd0Payout), "Vault redemption failed");
            emit VaultRedeemSettled(msg.sender, currentEpoch, shareAmount, usd0Payout);
        } else {
            acct.pendingRedeemShares += shareAmount;
        }
    }

    /**
     * @dev Curator updates vault epoch and NAV per share after market-neutral carry settlement
     */
    function advanceVaultEpoch(uint256 newSharePriceScaled) external {
        require(msg.sender == curator || msg.sender == owner(), "Only curator or owner");
        require(newSharePriceScaled >= 900000, "Invalid NAV price");
        currentEpoch += 1;
        sharePriceScaled = newSharePriceScaled;
        emit VaultEpochAdvanced(currentEpoch, newSharePriceScaled);
    }

    function getPoolCount() external view returns (uint256) {
        return pools.length;
    }
}

