export interface TokenAsset {
  symbol: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  pegTarget: string;
  apy: number;
  maxApy?: number;
  tvl: number;
  collateralization: number;
  stakedSupplyPct: number;
  contractAddress: string;
  category: 'Stablecoin' | 'Liquid Bond' | 'Savings' | 'Governance' | 'Reward';
  color: string;
  badgeBg: string;
  backingAssets: string[];
}

export interface OpportunityItem {
  id: string;
  asset: string;
  sublabel: string;
  iconSymbol: string;
  tvl: number;
  protocol: string;
  category: 'Usual / FTUSDT' | 'Money Markets' | 'Liquidity Pools' | 'Vaults' | 'Flash Protocol';
  rewardTokens: string[];
  apy: number | null;
  lockMonths?: number;
  href: string;
  external?: boolean;
}

export interface EcosystemPartner {
  id: string;
  name: string;
  category: 'Usual' | 'DEXs' | 'CEXs' | 'Money Markets' | 'Network' | 'Yield' | 'Vaults' | 'Bridge' | 'Oracle' | 'Security';
  tag: string;
  description: string;
  url: string;
  highlight?: string;
  accentColor: string;
}

export interface BlogPost {
  slug: string;
  date: string;
  category: 'Announcement' | 'Product' | 'Governance' | 'Education' | 'Security';
  title: string;
  badgeText: string;
  badgeAccent: string;
  theme: 'light' | 'dark';
  summary: string;
  readTime: string;
  content: string[];
}

export const CONTRACT_ADDRESSES = {
  FTUSDT: process.env.NEXT_PUBLIC_FTUSDT_ADDRESS || 'TVqAxiwSA4RSd9bGjXuqg3dv5siAJUzeb7',
  COLLATERAL_MANAGER: process.env.NEXT_PUBLIC_COLLATERAL_MANAGER_ADDRESS || 'TVeGgiMu4WpiXXzFMzbCASEg2AGpHtRi5r',
  PRICE_ORACLE: process.env.NEXT_PUBLIC_PRICE_ORACLE_ADDRESS || 'TYMsMitAFdjtrck6tzbkWKGZsWUb38qFmN',
  GOVERNANCE: process.env.NEXT_PUBLIC_GOVERNANCE_ADDRESS || 'TW4LnN7m3YpTbftNCSQeZfGzNHkd4KWv8o',
  INSURANCE_POOL: process.env.NEXT_PUBLIC_INSURANCE_POOL_ADDRESS || 'TCvLjn16Z9rBTHVVYmjHCVw2oD9Qh1jVHK',
  USUAL_GOV_TOKEN:
    process.env.NEXT_PUBLIC_USUAL_GOV_TOKEN_ADDRESS || 'TUsualGovToken9xLm2Qp7VzK4NfH3Jc8R',
  RWA_ENGINE:
    process.env.NEXT_PUBLIC_USUAL_RWA_ENGINE_ADDRESS || 'TRWA8UsualEngine9xLm2Qp7VzK4NfH3Jc',
  LIQUIDITY_VAULT:
    process.env.NEXT_PUBLIC_USUAL_LIQUIDITY_VAULT_ADDRESS || 'TLiqVaultLagoon9Summits7VzK4NfH3Jc',
  USD0_ETH: '0x73A15FeD60Bf67631dC6cd7Bc5B6e8da8190aCF5',
  USUAL_ETH: '0xC4441c2BE5d8fA8126822B9929CA0b81Ea0DE38E',
  UNISWAP_POOL: '0xABfCA96716cf2911bBB50A4CDBcBAffA2ef8EcDa',
  LAGOON_VAULT: '0x8245fd9ae99a482dfe76576dd4298f799c041d61',
};

export const PROTOCOL_METRICS = {
  currentTvl: 540696031,
  daoTreasury: 28940000,
  marketCap: 21460000,
  redistributed: 22210531,
  stakingApy: 10,
  lockingApy: 16,
  maxLockingApy: 27,
  collateralizationRatio: 100.39,
  cdpMinimumRatio: 150.0,
  treasuryCoverage: 134,
  stakedSupplyPct: 62.44,
  burnedSupplyPct: 17.31,
  auditsCount: 20,
  auditors: ['Paladin', 'Halborn', 'Spearbit', 'Cantina', 'Sherlock', 'CertiK'],
  nextMilestoneName: 'GHO',
  nextMilestoneRemaining: 156210000,
  nextMilestoneTarget: 696880000,
};

export const TOKEN_ASSETS: Record<string, TokenAsset> = {
  USD0: {
    symbol: 'USD0',
    name: 'Usual Dollar (FTUSDT)',
    tagline: 'The Ultimate RWA & Flash Fiat Stablecoin',
    description:
      'The world’s first RWA stablecoin that aggregates US Treasury Bill tokens and TRON/EVM collateral reserves, providing a secure, bankruptcy-remote solution unlinked to traditional fractional-reserve bank deposits.',
    price: 0.9998,
    pegTarget: '1 USD0 ≈ 0.9998 USDC',
    apy: 4.0,
    maxApy: 13.0,
    tvl: 538911030,
    collateralization: 100.39,
    stakedSupplyPct: 92,
    contractAddress: CONTRACT_ADDRESSES.FTUSDT,
    category: 'Stablecoin',
    color: '#16A34A',
    badgeBg: 'rgba(22, 163, 74, 0.12)',
    backingAssets: ['USYC (Hashnote)', 'M0 Protocol', 'USDtb (Ethena)', 'USTB (Superstate)', 'TRX/USDT Overcollateral (150%)'],
  },
  bUSD0: {
    symbol: 'bUSD0',
    name: 'Bonded USD0 (USD0++ / bFTUSDT)',
    tagline: 'Liquid RWA Savings Bond with Protocol Upside',
    description:
      'A liquid staking version of USD0 / FTUSDT acting like a programmable savings account for Real-World Assets with a 4-year maturity, floor-price parity protection ($0.92), and continuous $USUAL / $FLASH yield.',
    price: 0.9765,
    pegTarget: '1 bUSD0 ≈ 0.9765 USD0',
    apy: 13.0,
    maxApy: 17.0,
    tvl: 489002107,
    collateralization: 100.3,
    stakedSupplyPct: 88,
    contractAddress: CONTRACT_ADDRESSES.RWA_ENGINE,
    category: 'Liquid Bond',
    color: '#15803D',
    badgeBg: 'rgba(21, 128, 61, 0.14)',
    backingAssets: ['1:1 Locked USD0 / FTUSDT', 'Short-Term US T-Bills'],
  },
  sUSD0: {
    symbol: 'sUSD0',
    name: 'Savings USD0 (sFTUSDT)',
    tagline: 'Instant-Liquidity RWA Savings Account',
    description:
      'Earn native RWA Treasury yield with zero lock-up period. Instant 1:1 redemption back into USD0 / FTUSDT while compounding underlying risk-free yield.',
    price: 1.013,
    pegTarget: '1 sUSD0 ≈ 1.0130 USD0',
    apy: 17.0,
    tvl: 8564681,
    collateralization: 100.5,
    stakedSupplyPct: 74,
    contractAddress: CONTRACT_ADDRESSES.RWA_ENGINE,
    category: 'Savings',
    color: '#0D9488',
    badgeBg: 'rgba(13, 148, 136, 0.12)',
    backingAssets: ['USD0 Reserve', 'Overnight Reverse Repo T-Bills'],
  },
  USUAL: {
    symbol: 'USUAL',
    name: 'Usual Governance ($USUAL / $FLASH)',
    tagline: 'The Revenue-Based Token at the Heart of the Protocol',
    description:
      'Uniquely designed with intrinsic value tied directly to 90% of protocol revenue. Disinflationary emission model where fewer tokens are minted as TVL scales.',
    price: 0.1712,
    pegTarget: '1 USUAL ≈ $0.1712 USDC',
    apy: 10.0,
    maxApy: 27.0,
    tvl: 21460000,
    collateralization: 134.0,
    stakedSupplyPct: 62.44,
    contractAddress: CONTRACT_ADDRESSES.GOVERNANCE,
    category: 'Governance',
    color: '#A855F7',
    badgeBg: 'rgba(168, 85, 247, 0.12)',
    backingAssets: ['134% DAO Treasury Coverage ($28.93M)'],
  },
  USUALx: {
    symbol: 'USUALx',
    name: 'Staked & Locked USUAL (USUALx / lUSUALx)',
    tagline: 'Liquid & Time-Locked Revenue Redistribution Share',
    description:
      'Stake USUAL into USUALx for 10% liquid APY or lock for 1, 3, 6, or 12 months (lUSUALx) to earn up to 27% APY in direct USD0 + USUAL revenue sharing.',
    price: 0.1895,
    pegTarget: '1 USUALx ≈ 1.1068 USUAL',
    apy: 18.0,
    maxApy: 27.0,
    tvl: 11429210,
    collateralization: 134.0,
    stakedSupplyPct: 81.2,
    contractAddress: CONTRACT_ADDRESSES.GOVERNANCE,
    category: 'Reward',
    color: '#EC4899',
    badgeBg: 'rgba(236, 72, 153, 0.12)',
    backingAssets: ['90% Protocol Revenue Switch', 'Early Unstake Fee Redistribution'],
  },
  EUR0: {
    symbol: 'EUR0',
    name: 'Usual Euro (EUR0)',
    tagline: 'Euro-Denominated RWA Stablecoin with Direct IBAN Rails',
    description:
      'Backed 1:1 by short-term European Sovereign Treasury Bills (euTBL) with direct SEPA Instant IBAN deposit and withdrawal rails.',
    price: 1.078,
    pegTarget: '1 EUR0 ≈ 1.0000 EURC',
    apy: 3.5,
    tvl: 226561,
    collateralization: 100.4,
    stakedSupplyPct: 64,
    contractAddress: '0xEUR0dc6cd7Bc5B6e8da8190aCF5',
    category: 'Stablecoin',
    color: '#2563EB',
    badgeBg: 'rgba(37, 99, 235, 0.12)',
    backingAssets: ['euTBL (European Sovereign T-Bills)', 'EURC Liquidity Buffer'],
  },
  ETH0: {
    symbol: 'ETH0',
    name: 'Usual Ether (ETH0)',
    tagline: 'Yield-Bearing Synthetic ETH Backed by Lido wstETH',
    description:
      'Maintain full ETH exposure collateralized 1:1 by institutional liquid staked Ether (wstETH) while earning USUAL revenue redistribution.',
    price: 3142.5,
    pegTarget: '1 ETH0 ≈ 1.0000 ETH',
    apy: 5.2,
    tvl: 1860268,
    collateralization: 101.2,
    stakedSupplyPct: 77,
    contractAddress: '0xETH0dc6cd7Bc5B6e8da8190aCF5',
    category: 'Stablecoin',
    color: '#4F46E5',
    badgeBg: 'rgba(79, 70, 229, 0.12)',
    backingAssets: ['wstETH (Lido Wrapped Staked ETH)'],
  },
};

export const OPPORTUNITIES_LIST: OpportunityItem[] = [
  {
    id: 'usualx-12m',
    asset: 'USUALx',
    sublabel: 'Locked - 12 months',
    iconSymbol: 'USUALx',
    tvl: 8371443.94,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USUAL', 'USD0'],
    apy: 27.0,
    lockMonths: 12,
    href: '/swap?from=USUAL&to=USUALx&mode=lock&months=12',
  },
  {
    id: 'usualx-6m',
    asset: 'USUALx',
    sublabel: 'Locked - 6 months',
    iconSymbol: 'USUALx',
    tvl: 496855.54,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USUAL', 'USD0'],
    apy: 18.0,
    lockMonths: 6,
    href: '/swap?from=USUAL&to=USUALx&mode=lock&months=6',
  },
  {
    id: 'susd0-savings',
    asset: 'sUSD0',
    sublabel: 'Savings USD0 / sFTUSDT',
    iconSymbol: 'sUSD0',
    tvl: 8564681.0,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USD0'],
    apy: 17.0,
    href: '/swap?from=USD0&to=sUSD0',
  },
  {
    id: 'usualx-3m',
    asset: 'USUALx',
    sublabel: 'Locked - 3 months',
    iconSymbol: 'USUALx',
    tvl: 464867.97,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USUAL', 'USD0'],
    apy: 14.0,
    lockMonths: 3,
    href: '/swap?from=USUAL&to=USUALx&mode=lock&months=3',
  },
  {
    id: 'busd0-uzr',
    asset: 'bUSD0 (UZR)',
    sublabel: 'Fira Zero-Coupon Bond - Jun 11, 28',
    iconSymbol: 'bUSD0',
    tvl: 473820501.04,
    protocol: 'Fira',
    category: 'Money Markets',
    rewardTokens: ['USD0'],
    apy: 13.0,
    href: '/swap?from=USD0&to=bUSD0',
  },
  {
    id: 'usualx-1m',
    asset: 'USUALx',
    sublabel: 'Locked - 1 month',
    iconSymbol: 'USUALx',
    tvl: 79952.14,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USUAL', 'USD0'],
    apy: 12.0,
    lockMonths: 1,
    href: '/swap?from=USUAL&to=USUALx&mode=lock&months=1',
  },
  {
    id: 'usualx-liquid',
    asset: 'USUALx',
    sublabel: 'Liquid Staking USUAL',
    iconSymbol: 'USUALx',
    tvl: 2017091.09,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USUAL'],
    apy: 10.0,
    href: '/swap?from=USUAL&to=USUALx',
  },
  {
    id: 'uni-usd0-usdc',
    asset: 'USD0 / USDC',
    sublabel: 'Uniswap V3 Concentrated Pool',
    iconSymbol: 'USD0',
    tvl: 1771428.17,
    protocol: 'Uniswap',
    category: 'Liquidity Pools',
    rewardTokens: ['USUAL', 'USD0', 'USDC'],
    apy: 8.5,
    href: '/liquidity?pool=Uniswap-USD0-USDC',
  },
  {
    id: 'lagoon-uuscc',
    asset: 'uUSCC++ Vault',
    sublabel: '9Summits Superstate USCC & USTB',
    iconSymbol: 'bUSD0',
    tvl: 2496540.0,
    protocol: 'Lagoon',
    category: 'Vaults',
    rewardTokens: ['USUAL', 'USD0'],
    apy: 7.36,
    href: '/vault',
  },
  {
    id: 'uni-busd0-usd0',
    asset: 'bUSD0 / USD0',
    sublabel: 'Uniswap Fixed Range 0.92 - 1.00',
    iconSymbol: 'bUSD0',
    tvl: 3527328.67,
    protocol: 'Uniswap',
    category: 'Liquidity Pools',
    rewardTokens: ['USUAL', 'bUSD0', 'USD0'],
    apy: 6.6,
    href: '/liquidity?pool=Uniswap-bUSD0-USD0',
  },
  {
    id: 'morpho-usdc',
    asset: 'USDC / bUSD0',
    sublabel: 'MEV Capital Curated Market',
    iconSymbol: 'USD0',
    tvl: 1800298.06,
    protocol: 'Morpho',
    category: 'Money Markets',
    rewardTokens: ['USUAL'],
    apy: 5.7,
    href: '/vault?Curator=Morpho',
  },
  {
    id: 'busd0-bond',
    asset: 'bUSD0',
    sublabel: 'Bond USD0 / bFTUSDT Base Yield',
    iconSymbol: 'bUSD0',
    tvl: 489002107.47,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USUAL'],
    apy: 5.3,
    href: '/swap?from=USD0&to=bUSD0',
  },
  {
    id: 'eth0-usual',
    asset: 'ETH0',
    sublabel: 'Usual Staked ETH Wrapper',
    iconSymbol: 'ETH0',
    tvl: 1432415.2,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['USUAL'],
    apy: 5.2,
    href: '/swap?from=ETH&to=ETH0',
  },
  {
    id: 'ftusdt-flash-pool',
    asset: 'FTUSDT Flash Pool',
    sublabel: '0.09% Atomic Flash Loan & Multi-Sig Reserve',
    iconSymbol: 'USD0',
    tvl: 12500000.0,
    protocol: 'FTUSDT',
    category: 'Flash Protocol',
    rewardTokens: ['USUAL', 'USD0'],
    apy: 9.4,
    href: '/flash',
  },
  {
    id: 'seur0-savings',
    asset: 'sEUR0',
    sublabel: 'Savings EUR0 (European T-Bills)',
    iconSymbol: 'EUR0',
    tvl: 53086.84,
    protocol: 'Usual',
    category: 'Usual / FTUSDT',
    rewardTokens: ['EUR0'],
    apy: 3.5,
    href: '/swap?from=EUR0&to=sEUR0',
  },
];

export const TREASURY_BREAKDOWN = [
  { asset: 'ETH / TRX Reserve', symbol: 'ETH', percentage: 38.0, valueUsd: 10993400, color: '#141414' },
  { asset: 'bUSD0 (RWA Liquid Bond)', symbol: 'bUSD0', percentage: 33.0, valueUsd: 9546900, color: '#16A34A' },
  { asset: 'USD0 / FTUSDT Liquid', symbol: 'USD0', percentage: 22.0, valueUsd: 6364600, color: '#22C55E' },
  { asset: 'USUAL / FLASH Governance', symbol: 'USUAL', percentage: 2.7, valueUsd: 781110, color: '#A855F7' },
  { asset: 'ARB / BASE / BNB / TRON Others', symbol: 'MULTI', percentage: 4.3, valueUsd: 1243990, color: '#6366F1' },
];

export const COLLATERAL_TABLE = [
  {
    asset: 'USD0 / FTUSDT',
    sharePct: '99.61%',
    collateralTokens: ['USYC', 'M0', 'USDtb', 'USTB', 'TRX-CDP'],
    extraCount: 8,
    valueUsd: 540667190.94,
    color: '#16A34A',
  },
  {
    asset: 'ETH0',
    sharePct: '0.34%',
    collateralTokens: ['wstETH'],
    extraCount: 0,
    valueUsd: 1860268.07,
    color: '#4F46E5',
  },
  {
    asset: 'EUR0',
    sharePct: '0.04%',
    collateralTokens: ['euTBL'],
    extraCount: 0,
    valueUsd: 226561.05,
    color: '#2563EB',
  },
  {
    asset: 'USD0a / sFTUSDT',
    sharePct: '0.01%',
    collateralTokens: ['USCC', 'USDC'],
    extraCount: 0,
    valueUsd: 28440.96,
    color: '#0D9488',
  },
];

export const HYPE_MILESTONES = [
  { name: 'Origin', tvl: 0, tag: '$0' },
  { name: 'TrueUSD / YLDS / USDtb', tvl: 512670000, tag: '$512.67M', count: 102 },
  { name: 'Usual / FTUSDT Current', tvl: 540660000, tag: '$540.66M', current: true },
  { name: 'Aave GHO Target', tvl: 696880000, tag: '$696.88M', next: true },
  { name: 'USDD / PYUSD / Tier-1', tvl: 2500000000, tag: '$2.50B', count: 11 },
  { name: 'Tether Monopoly', tvl: 175450000000, tag: '$175.45B' },
];

export const ECOSYSTEM_PARTNERS: EcosystemPartner[] = [
  {
    id: 'usd0-core',
    name: 'USD0 / FTUSDT',
    category: 'Usual',
    tag: 'Token',
    description: 'The RWA & TRC-20/EVM stablecoin aggregating US Treasury Bill tokens and overcollateralized reserves for a bankruptcy-remote alternative to bank deposits.',
    url: '/swap?from=USDC&to=USD0',
    accentColor: '#16A34A',
  },
  {
    id: 'busd0-core',
    name: 'USD0++ (bUSD0)',
    category: 'Usual',
    tag: 'Token',
    description: 'bUSD0 is a liquid staking version of USD0 with a 4-year lock-up, earning RWA-backed yield through $USUAL and $FLASH revenue rewards.',
    url: '/swap?from=USD0&to=bUSD0',
    accentColor: '#15803D',
  },
  {
    id: 'usual-core',
    name: 'USUAL ($FLASH)',
    category: 'Usual',
    tag: 'Token',
    description: 'USUAL is the Revenue-Based Token driving USD0 adoption, protocol growth, and 90% community cash-flow redistribution.',
    url: '/swap?from=USDC&to=USUAL',
    accentColor: '#A855F7',
  },
  {
    id: 'usualx-core',
    name: 'USUALx',
    category: 'Usual',
    tag: 'Token',
    description: 'Staked and time-locked USUAL unlocks up to 27% APY in direct revenue sharing, converting protocol growth into real USD0 rewards.',
    url: '/swap?from=USUAL&to=USUALx',
    accentColor: '#EC4899',
  },
  {
    id: 'binance',
    name: 'Binance',
    category: 'CEXs',
    tag: 'Investor & Exchange',
    description: 'Binance is the largest cryptocurrency exchange by trading volume, serving 185M+ users across 180+ countries with deep USUAL spot & Launchpool liquidity.',
    url: 'https://binance.com',
    accentColor: '#F59E0B',
  },
  {
    id: 'coinbase',
    name: 'Coinbase',
    category: 'CEXs',
    tag: 'Exchange & Custody',
    description: 'Coinbase provides institutional-grade custody, prime brokerage, and seamless fiat-to-USDC onramping for minting USD0.',
    url: 'https://coinbase.com',
    accentColor: '#2563EB',
  },
  {
    id: 'morpho',
    name: 'Morpho',
    category: 'Money Markets',
    tag: 'Lending Protocol',
    description: 'A permissionless, non-custodial protocol for earning interest and borrowing against bUSD0 and USD0 on immutable infrastructure.',
    url: 'https://morpho.org',
    accentColor: '#3B82F6',
  },
  {
    id: 'euler',
    name: 'Euler Finance',
    category: 'Money Markets',
    tag: 'Modular Lending',
    description: 'Euler is a modular lending platform that enables users to lend, loop, borrow, and build leveraged RWA strategies without limits.',
    url: 'https://euler.finance',
    accentColor: '#0EA5E9',
  },
  {
    id: 'curve',
    name: 'Curve Finance',
    category: 'DEXs',
    tag: 'StableSwap AMM',
    description: 'Creating deep on-chain liquidity for USD0/USDC and bUSD0/USD0 pairs using advanced StableSwap bonding curves.',
    url: '/liquidity',
    accentColor: '#EF4444',
  },
  {
    id: 'pendle',
    name: 'Pendle Finance',
    category: 'Yield',
    tag: 'Yield Tokenization',
    description: 'Pendle is a DeFi protocol focused on yield trading, allowing users to split bUSD0 into Principal Tokens (PT) and Yield Tokens (YT).',
    url: 'https://pendle.finance',
    accentColor: '#14B8A6',
  },
  {
    id: 'lagoon',
    name: 'Lagoon x 9Summits',
    category: 'Vaults',
    tag: 'Curated Vault',
    description: 'Curated market-neutral RWA and crypto carry vaults reinvesting USD0++ into Superstate USTB and USCC funds.',
    url: '/vault',
    accentColor: '#8B5CF6',
  },
  {
    id: 'tron-network',
    name: 'TRON & Nile Network',
    category: 'Network',
    tag: 'TRC-20 Settlement',
    description: 'High-throughput TRC-20 smart contract execution powering FTUSDT Flash Loans, Multi-Sig Flash Transactions, and 6-decimal settlement.',
    url: '/flash',
    accentColor: '#DC2626',
  },
  {
    id: 'chainlink-multioracle',
    name: 'MultiOracle Consensus',
    category: 'Oracle',
    tag: 'Price Feeds',
    description: 'Weighted multi-oracle consensus with 10% max price deviation guard, 1-hour heartbeat verification, and automatic circuit breakers.',
    url: '/explore',
    accentColor: '#2563EB',
  },
  {
    id: 'sherlock-halborn',
    name: 'Sherlock, Spearbit & CertiK',
    category: 'Security',
    tag: '20x Audited + Insurance Pool',
    description: 'Comprehensive formal verification, 20 independent security audits, plus an on-chain InsurancePool contract covering up to 100,000 FTUSDT per claim.',
    url: '/flash?tab=insurance',
    accentColor: '#10B981',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'two-markets-one-spread-one-yield-zero-direction',
    date: 'Aug 6, 2026',
    category: 'Product',
    title: 'Two markets. One spread. One yield. Zero direction.',
    badgeText: 'Meet the first Markov Vault',
    badgeAccent: '#A855F7',
    theme: 'light',
    readTime: '5 min read',
    summary:
      'Now on Usual & FTUSDT: a market-neutral vault curated by Markov Labs & 9Summits, built on Hyperliquid funding, Superstate USTB, and Aave credit.',
    content: [
      'Traditional DeFi yield often forces depositors to take directional beta on volatile crypto assets. When the market turns, funding dries up or principal suffers drawdown.',
      'Today we are introducing our curated Vault architecture (/vault): combining bankruptcy-remote US Treasury Bill collateral (USTB & USYC) with delta-neutral basis capture and Superstate USCC crypto carry.',
      'Depositors can allocate bUSD0 / FTUSDT directly from the Vault interface with transparent 3% management and 20% performance fees, audited valuation managers, and 2-day settlement windows.',
    ],
  },
  {
    slug: 'we-built-the-fintech-you-own-usual-v2-is-live',
    date: 'Jun 18, 2026',
    category: 'Announcement',
    title: 'We built the FinTech you own. Usual V2 & FTUSDT Suite is live.',
    badgeText: 'Usual v2 is Live',
    badgeAccent: '#9333EA',
    theme: 'light',
    readTime: '6 min read',
    summary:
      'A new unified interface, a single account for your currencies (USD0, EUR0, ETH0, FTUSDT), RWA bonds, flash loans, and the foundation we stack a full decentralized bank on top of.',
    content: [
      'Centralized stablecoin issuers operate like commercial banks: they pocket 100% of the risk-free Treasury yield generated by your deposits while exposing you to opaque fractional reserves.',
      'With V2, every dollar and euro inside the protocol works for its holders. 90% of protocol revenue is redistributed back to the community through USUALx staking and locking (up to 27% APY).',
      'Even further, our smart contract suite adds native 0.09% Atomic Flash Loans, Multi-Sig Time-Delayed Flash Transactions, 150% Overcollateralized Fixed-Term Loans, and an On-Chain Insurance Pool.',
    ],
  },
  {
    slug: 'from-bank-account-to-eur0-no-exchange-needed',
    date: 'Mar 3, 2026',
    category: 'Product',
    title: 'From Bank Account to EUR0 & FTUSDT. No Exchange Needed.',
    badgeText: 'EUR0 Bank Transfers Are Here',
    badgeAccent: '#A855F7',
    theme: 'dark',
    readTime: '4 min read',
    summary:
      'For most people, accessing a stablecoin still starts the same way: open an exchange, deposit euros, buy an intermediate token, transfer it somewhere else. That changes today with My IBAN.',
    content: [
      'Every user in the app dashboard now gets dedicated personal SEPA Instant IBAN rails (IE64 IRCE 9205 0112 3456 78 / BIC IRCEIE2DXXX).',
      'Send Euros from any bank account and receive EUR0 or USD0/FTUSDT directly into your self-custodial wallet with zero CEX intermediary fees.',
      'Once on-chain, deploy your funds into sEUR0 (3.5% APY), sUSD0 (17% APY), or lock USUALx for 27% APY in two clicks.',
    ],
  },
  {
    slug: 'multi-sig-flash-transactions-and-circuit-breakers',
    date: 'Jan 24, 2026',
    category: 'Security',
    title: 'Inside FTUSDT Smart Contracts: Multi-Sig Flash Transactions & Circuit Breakers.',
    badgeText: 'Smart Contract Architecture',
    badgeAccent: '#10B981',
    theme: 'dark',
    readTime: '7 min read',
    summary:
      'How FTUSDT.sol, MultiOracle.sol, and InsurancePool.sol protect institutional transfers with programmable execution delays, multi-sig approvals, and automated volume spike circuit breakers.',
    content: [
      'High-value stablecoin treasury operations require more than raw ERC-20/TRC-20 transfers. FTUSDT introduces native FlashTransaction structs directly at the token layer.',
      'Senders can define a custom execution window (1 minute to 365 days), a minimum execution time delay, a UTF-8 purpose hash, and N-of-M multi-sig approver requirements before funds settle.',
      'Combined with our atomic flashLoan() state-hash verification (__getStateHash() == hashBefore) and MultiOracle 10% deviation guards, FTUSDT sets a new bar for programmable stablecoin safety.',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: 'What is Usual / FTUSDT Protocol?',
    answer:
      'Usual / FTUSDT is a decentralized banking protocol and multi-chain RWA stablecoin infrastructure. It issues fiat-backed stablecoins (USD0 / FTUSDT, EUR0) collateralized 1:1 by Real-World Assets (US Treasury Bills) and overcollateralized on-chain reserves, while redistributing 90% of protocol revenue and ownership back to users through the $USUAL ($FLASH) governance token.',
  },
  {
    question: 'Why choose Usual & FTUSDT over USDT or USDC?',
    answer:
      'Traditional stablecoin issuers privatize billions in Treasury yield while socializing banking risks to token holders. Our protocol eliminates fractional-reserve bank exposure by aggregating short-duration T-Bills (USYC, M0, USDtb, USTB), protects holders with an on-chain Insurance Pool, and shares 90% of generated revenue with stakers and lockers.',
  },
  {
    question: 'What is USD0 / FTUSDT and how is its peg maintained?',
    answer:
      'USD0 (FTUSDT on TRON/EVM) is the core stability asset backed 1:1 by real-time RWA reserves and 150% overcollateralized CDP positions. Its peg ($1.00 ± 1% tolerance) is continuously monitored by our MultiOracle consensus contract and arbitrageable 24/7 via primary mint/redeem and Curve/Uniswap pools.',
  },
  {
    question: 'What is bUSD0 (USD0++ / bFTUSDT) and what is the LDT concept?',
    answer:
      'bUSD0 is the Liquid Deposit Token (LDT) / liquid staking bond version of USD0 with a 4-year maturity. It functions like a high-yield RWA savings account that remains fully transferable and composable across DeFi (Morpho, Pendle, Uniswap, Lagoon Vaults) while accruing continuous $USUAL rewards.',
  },
  {
    question: 'How do USUALx Staking and Time-Locking (1m to 12m) work?',
    answer:
      'By staking USUAL into USUALx, you activate the protocol Revenue Switch and earn 10% liquid APY plus a share of early-redemption fees. Locking USUALx into lUSUALx for 1 month (12% APY), 3 months (14% APY), 6 months (18% APY), or 12 months (27% APY) multiplies your USD0 + USUAL cash-flow redistribution.',
  },
  {
    question: 'How do Flash Loans and Multi-Sig Flash Transactions work in FTUSDT.sol?',
    answer:
      'Our FTUSDT smart contract includes two advanced primitives: (1) Atomic Flash Loans charging a 0.09% fee with cryptographic state-hash verification and hourly volume circuit breakers, and (2) Time-Delayed Multi-Sig Flash Transactions that let treasuries schedule transfers with a minimum execution delay, expiration deadline, and required multi-sig approvals.',
  },
];

