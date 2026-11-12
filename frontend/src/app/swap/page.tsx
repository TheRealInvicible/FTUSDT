'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/app/AppShell';
import { TokenBadge } from '@/components/ui/ProtocolIcons';
import { TOKEN_ASSETS } from '@/data/protocolData';
import { useWeb3Context } from '@/context/Web3Context';

const SWAP_FAQS = [
  {
    q: 'What is USD0 / FTUSDT?',
    a: 'USD0 (and FTUSDT on TRON/EVM) is the world’s first RWA stablecoin that aggregates US Treasury Bill tokens (USYC, M0, USDtb, USTB) alongside 150% overcollateralized on-chain reserves, providing a bankruptcy-remote solution unlinked to commercial bank deposits.',
  },
  {
    q: 'What is LDT concept?',
    a: 'Liquid Deposit Tokens (LDT) like bUSD0 (USD0++) represent locked Real-World Asset deposits in a liquid, transferable token wrapper. Holders earn continuous $USUAL yield and RWA returns while retaining full DeFi composability.',
  },
  {
    q: 'Why USD0 is safer?',
    a: 'Unlike fiat stablecoins exposed to commercial bank runs (e.g., SVB), USD0 is 100.39% collateralized by ultra-short-duration US Treasury Bills, monitored by MultiOracle consensus, and backstopped by our on-chain InsurancePool.sol.',
  },
  {
    q: 'Can I earn yield with USD0?',
    a: 'Yes! You can convert USD0 into sUSD0 (17% Savings APY with instant liquidity), bUSD0 (13% RWA Liquid Bond APY), or stake USUAL into USUALx and lock for 12 months to earn up to 27% APY.',
  },
  {
    q: 'How to mint USD0 / FTUSDT?',
    a: 'Select USDC, USDT, or TRX in the Spend box on the right to swap 1:1 with zero protocol fee, or switch to the "CDP Mint" tab to lock collateral directly in CollateralManager.sol and mint FTUSDT.',
  },
  {
    q: 'How to redeem USD0?',
    a: 'Flip the exchange direction (↓) to swap USD0 or bUSD0 back into USDC/USDT at any time, or burn FTUSDT in the CDP tab to release your locked collateral.',
  },
  {
    q: 'How to stake your USD0',
    a: 'Select USD0 as Spend and bUSD0 or sUSD0 as Receive, or open the "Earn Mode" drawer below the Receive input to automatically route your swap into the highest-yielding staking tier.',
  },
];

function SwapContent() {
  const searchParams = useSearchParams();
  const initialFrom = searchParams.get('from') || 'USDC';
  const initialTo = searchParams.get('to') || 'USD0';
  const initialMode = searchParams.get('mode') === 'lock' ? 'lock' : 'exchange';

  const {
    account,
    connect,
    balances,
    executeSwap,
    lockCollateralAndMint,
    collateralPosition,
  } = useWeb3Context();

  const [selectedAssetKey, setSelectedAssetKey] = useState<string>(
    TOKEN_ASSETS[initialTo] ? initialTo : 'USD0'
  );
  const [tradeMode, setTradeMode] = useState<'exchange' | 'lock' | 'cdp'>(initialMode);
  const [spendToken, setSpendToken] = useState<string>(initialFrom);
  const [receiveToken, setReceiveToken] = useState<string>(initialTo);
  const [spendAmount, setSpendAmount] = useState<string>('');
  const [lockMonths, setLockMonths] = useState<number>(12);
  const [earnModeOpen, setEarnModeOpen] = useState<boolean>(false);
  const [selectedEarnTier, setSelectedEarnTier] = useState<'none' | 'susd0' | 'busd0' | 'usualx12'>('busd0');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const assetInfo = TOKEN_ASSETS[selectedAssetKey] || TOKEN_ASSETS.USD0;
  const numSpend = parseFloat(spendAmount) || 0;

  const estimatedReceive =
    tradeMode === 'cdp'
      ? (numSpend / 1.5).toFixed(2)
      : spendToken === 'USDC' && receiveToken === 'USD0'
      ? (numSpend * 1.0002).toFixed(2)
      : (numSpend * 0.9998).toFixed(2);

  const handleFlipTokens = () => {
    const temp = spendToken;
    setSpendToken(receiveToken);
    setReceiveToken(temp);
    if (TOKEN_ASSETS[temp]) setSelectedAssetKey(temp);
  };

  const handleExecute = async () => {
    if (!account) {
      await connect('simulated');
      return;
    }
    const amt = numSpend > 0 ? numSpend : 1000;
    if (tradeMode === 'cdp') {
      await lockCollateralAndMint(amt, Number((amt / 1.5).toFixed(2)));
    } else if (tradeMode === 'lock') {
      await executeSwap(spendToken, 'USUALx', amt, lockMonths);
    } else {
      await executeSwap(spendToken, receiveToken, amt);
    }
    setSpendAmount('');
  };

  return (
    <AppShell breadcrumbParent="Invest" breadcrumbCurrent="Exchange">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* =========================================================
            LEFT 7 COLUMNS: Asset Details, 4 Metric Cards, Balance & FAQs
           ========================================================= */}
        <div className="lg:col-span-7 space-y-8">
          {/* Asset Switcher Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {Object.keys(TOKEN_ASSETS).map((key) => {
              const active = selectedAssetKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedAssetKey(key);
                    setReceiveToken(key);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    active
                      ? 'bg-[#141414] text-white border-[#141414]'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <TokenBadge symbol={key} size="xs" />
                  <span>{key}</span>
                </button>
              );
            })}
          </div>

          {/* Asset Title & External Explorer Badges (matching app_settle_swap.png) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <TokenBadge symbol={assetInfo.symbol} size="lg" />
              <h1 className="text-3xl font-bold tracking-tight text-[#141414]">
                {assetInfo.symbol}
              </h1>
              <div className="flex items-center gap-1.5 ml-1">
                <span
                  title="Smart Contract Verified"
                  className="w-7 h-7 rounded-full bg-zinc-200/80 flex items-center justify-center text-xs font-bold text-[#141414]"
                >
                  ◈
                </span>
                <span
                  title="Etherscan / TronScan"
                  className="w-7 h-7 rounded-full bg-[#141414] text-white flex items-center justify-center text-[11px] font-mono"
                >
                  ⛓
                </span>
                <span
                  title="DefiLlama Tracked"
                  className="w-7 h-7 rounded-full bg-[#141414] text-white flex items-center justify-center text-[11px] font-mono"
                >
                  🦙
                </span>
                <span
                  title="Token Terminal"
                  className="w-7 h-7 rounded-full bg-[#141414] text-white flex items-center justify-center text-[10px] font-mono font-bold"
                >
                  t_
                </span>
              </div>
            </div>

            <p className="text-sm text-zinc-500 max-w-2xl leading-relaxed">
              {assetInfo.description}
            </p>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-bold text-[#141414]">
                ${assetInfo.price.toFixed(4)}
              </span>
              <span className="text-xs text-zinc-400 font-medium">{assetInfo.pegTarget}</span>
            </div>
          </div>

          {/* 4 Metric Cards Row (exact match to app_settle_swap.png) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                Yield APY
              </span>
              <p className="text-lg font-bold text-[#141414] mt-1.5">
                {assetInfo.apy}%{assetInfo.maxApy ? ` – ${assetInfo.maxApy}%` : ''}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                Total Value Locked
              </span>
              <p className="text-lg font-bold text-[#141414] mt-1.5">
                ${assetInfo.tvl.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                Collateralization
              </span>
              <p className="text-lg font-bold text-[#141414] mt-1.5">
                {assetInfo.collateralization.toFixed(2)}%
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                Staked Supply
              </span>
              <p className="text-lg font-bold text-[#141414] mt-1.5">
                {assetInfo.stakedSupplyPct}%
              </p>
            </div>
          </div>

          {/* My Balance Section */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-[#141414] px-1">My balance</h2>
            <div className="relative rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs overflow-hidden">
              <div
                className={`flex items-center justify-between ${
                  !account ? 'blur-[4px] select-none opacity-60' : ''
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <TokenBadge symbol={assetInfo.symbol} size="lg" />
                  <div>
                    <p className="text-sm font-bold text-[#141414]">{assetInfo.symbol}</p>
                    <p className="text-xs text-zinc-500">{assetInfo.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-[#141414]">
                    $
                    {(
                      (balances[assetInfo.symbol] ?? 15000.43) * assetInfo.price
                    ).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {(balances[assetInfo.symbol] ?? 15000.43).toLocaleString()}{' '}
                    {assetInfo.symbol}
                  </p>
                </div>
              </div>

              {!account && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/40 backdrop-blur-[2px]">
                  <p className="text-xs font-medium text-zinc-600 mb-2">
                    You are currently disconnected
                  </p>
                  <button
                    type="button"
                    onClick={() => connect('simulated')}
                    className="px-6 py-2 rounded-xl bg-[#141414] hover:bg-zinc-800 text-white text-xs font-semibold shadow-sm"
                  >
                    Connect
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* FAQ Accordion List (matching app_settle_swap.png) */}
          <div className="rounded-3xl bg-white border border-zinc-200/80 divide-y divide-zinc-100 overflow-hidden shadow-2xs">
            {SWAP_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 hover:bg-zinc-50/80 transition-colors"
                  >
                    <h3 className="text-sm font-semibold text-[#141414]">{item.q}</h3>
                    <span className="text-lg font-light text-zinc-500">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================
            RIGHT 5 COLUMNS: Exchange / Lock / CDP Mint Widget
           ========================================================= */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          {/* Top Mode Pill Switcher + Gear */}
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center bg-white border border-zinc-200/90 rounded-full p-1">
              <button
                type="button"
                onClick={() => setTradeMode('exchange')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  tradeMode === 'exchange'
                    ? 'bg-[#F1F3F3] text-[#141414] shadow-2xs'
                    : 'text-zinc-500 hover:text-[#141414]'
                }`}
              >
                Exchange
              </button>
              <button
                type="button"
                onClick={() => {
                  setTradeMode('lock');
                  setSpendToken('USUAL');
                  setReceiveToken('USUALx');
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  tradeMode === 'lock'
                    ? 'bg-[#F1F3F3] text-[#141414] shadow-2xs'
                    : 'text-zinc-500 hover:text-[#141414]'
                }`}
              >
                Lock
              </button>
              <button
                type="button"
                onClick={() => {
                  setTradeMode('cdp');
                  setSpendToken('TRX');
                  setReceiveToken('FTUSDT');
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  tradeMode === 'cdp'
                    ? 'bg-purple-100 text-purple-800 shadow-2xs'
                    : 'text-zinc-500 hover:text-[#141414]'
                }`}
              >
                CDP Mint (150%)
              </button>
            </div>

            <span
              title="Slippage Tolerance: 0.05%"
              className="w-8 h-8 rounded-full hover:bg-zinc-200/70 flex items-center justify-center text-zinc-500 cursor-pointer text-sm"
            >
              ⚙
            </span>
          </div>

          {/* Spend Card */}
          <div className="relative">
            <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>
                  {tradeMode === 'cdp'
                    ? 'Lock Collateral (CollateralManager.sol)'
                    : tradeMode === 'lock'
                    ? 'Stake & Lock Amount'
                    : 'Spend'}
                </span>
                {tradeMode === 'cdp' && (
                  <span className="text-purple-600 font-medium">
                    Current Ratio: {collateralPosition.collateralRatioPct}%
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  value={spendAmount}
                  onChange={(e) => setSpendAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-3xl font-semibold text-[#141414] placeholder:text-zinc-300 focus:outline-none bg-transparent"
                />

                <div className="flex items-center gap-2 shrink-0">
                  <TokenBadge symbol={spendToken} size="sm" />
                  <select
                    value={spendToken}
                    onChange={(e) => setSpendToken(e.target.value)}
                    className="bg-[#F4F5F6] border border-zinc-200 rounded-full px-3 py-1.5 text-sm font-semibold text-[#141414] focus:outline-none"
                  >
                    <option value="USDC">USDC</option>
                    <option value="USDT">USDT</option>
                    <option value="USD0">USD0</option>
                    <option value="bUSD0">bUSD0</option>
                    <option value="USUAL">USUAL</option>
                    <option value="TRX">TRX</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
                <span>≈ ${(numSpend || 0).toLocaleString()}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSpendAmount(String(balances[spendToken] ?? 1000))
                  }
                  className="hover:text-[#141414] transition-colors"
                >
                  Balance: {(balances[spendToken] ?? 0).toLocaleString()} (Max)
                </button>
              </div>
            </div>

            {/* Center Flip Button */}
            <div className="flex justify-center -my-3.5 relative z-10">
              <button
                type="button"
                onClick={handleFlipTokens}
                className="w-8 h-8 rounded-xl bg-white border border-zinc-200 shadow-xs flex items-center justify-center text-xs text-zinc-600 hover:bg-zinc-50"
                aria-label="Invert tokens"
              >
                ↓
              </button>
            </div>

            {/* Receive Card */}
            <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>
                  {tradeMode === 'cdp'
                    ? 'Mint FTUSDT (150% Min Collateral)'
                    : tradeMode === 'lock'
                    ? 'Receive Locked lUSUALx'
                    : 'Receive'}
                </span>
                {/* Multi-token cluster preview */}
                <div className="flex items-center -space-x-1.5">
                  <TokenBadge symbol="EUR0" size="xs" />
                  <TokenBadge symbol="USD0" size="xs" />
                  <TokenBadge symbol="USUAL" size="xs" />
                  <TokenBadge symbol="ETH0" size="xs" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <p
                  className={`text-3xl font-semibold ${
                    numSpend > 0 ? 'text-[#141414]' : 'text-zinc-300'
                  }`}
                >
                  {numSpend > 0 ? estimatedReceive : '0.00'}
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <TokenBadge symbol={receiveToken} size="sm" />
                  <select
                    value={receiveToken}
                    onChange={(e) => {
                      setReceiveToken(e.target.value);
                      if (TOKEN_ASSETS[e.target.value]) {
                        setSelectedAssetKey(e.target.value);
                      }
                    }}
                    className="bg-[#F4F5F6] border border-zinc-200 rounded-full px-3 py-1.5 text-sm font-semibold text-[#141414] focus:outline-none"
                  >
                    <option value="USD0">USD0</option>
                    <option value="bUSD0">bUSD0</option>
                    <option value="sUSD0">sUSD0</option>
                    <option value="USUALx">USUALx</option>
                    <option value="USUAL">USUAL</option>
                    <option value="EUR0">EUR0</option>
                    <option value="ETH0">ETH0</option>
                    <option value="FTUSDT">FTUSDT</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
                <span>Zero protocol mint slippage</span>
                <span>
                  Balance: {(balances[receiveToken] ?? 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Lock Duration Selector (when in Lock mode) */}
          {tradeMode === 'lock' && (
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#141414]">Lock Duration</span>
                <span className="font-bold text-purple-600">
                  {lockMonths === 12
                    ? '27% APY'
                    : lockMonths === 6
                    ? '18% APY'
                    : lockMonths === 3
                    ? '14% APY'
                    : '12% APY'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { m: 1, label: '1m (12%)' },
                  { m: 3, label: '3m (14%)' },
                  { m: 6, label: '6m (18%)' },
                  { m: 12, label: '12m (27%)' },
                ].map((opt) => (
                  <button
                    key={opt.m}
                    type="button"
                    onClick={() => setLockMonths(opt.m)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                      lockMonths === opt.m
                        ? 'bg-[#141414] text-white border-[#141414]'
                        : 'bg-zinc-50 text-zinc-600 border-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Earn Mode Selector Bar (matching app_settle_swap.png) */}
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEarnModeOpen((o) => !o)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 text-xs font-semibold text-[#141414] hover:bg-zinc-50"
              >
                <span className="text-purple-600">⚡</span>
                <span>Earn Mode</span>
                <span className="text-[10px] text-zinc-400">{earnModeOpen ? '▴' : '▾'}</span>
              </button>
              <span className="text-xs text-zinc-500">
                up to <strong className="text-[#141414] text-sm">27.0%</strong>
              </span>
            </div>

            {earnModeOpen && (
              <div className="mt-3 pt-3 border-t border-zinc-100 space-y-2 text-xs">
                {(
                  [
                    { id: 'busd0', name: 'bUSD0 Liquid RWA Bond', apy: '13.0% APY', target: 'bUSD0' },
                    { id: 'susd0', name: 'sUSD0 Instant Savings', apy: '17.0% APY', target: 'sUSD0' },
                    { id: 'usualx12', name: 'USUALx 12-Month Lock', apy: '27.0% APY', target: 'USUALx' },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setSelectedEarnTier(tier.id);
                      setReceiveToken(tier.target);
                      setSelectedAssetKey(tier.target);
                    }}
                    className={`w-full p-2.5 rounded-xl flex items-center justify-between border ${
                      selectedEarnTier === tier.id
                        ? 'border-purple-500 bg-purple-50/50'
                        : 'border-zinc-100 hover:bg-zinc-50'
                    }`}
                  >
                    <span className="font-semibold text-[#141414]">{tier.name}</span>
                    <span className="font-bold text-emerald-600">{tier.apy}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={handleExecute}
            className="w-full py-4 rounded-2xl bg-[#141414] hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-sm"
          >
            {!account
              ? 'Connect'
              : tradeMode === 'cdp'
              ? `Lock ${numSpend || 1000} ${spendToken} & Mint FTUSDT`
              : tradeMode === 'lock'
              ? `Lock ${numSpend || 1000} ${spendToken} for ${lockMonths} Months`
              : `Exchange ${numSpend || 1000} ${spendToken} → ${receiveToken}`}
          </button>

          {/* Best Route Footer */}
          <div className="flex items-center justify-between px-2 pt-1 text-xs text-zinc-500">
            <span className="font-semibold text-[#141414]">Best route</span>
            <span>
              {numSpend > 0
                ? 'UsualRWAEngine Primary Mint (0.00% Fee)'
                : '--'}
            </span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function SwapPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading Exchange...</div>}>
      <SwapContent />
    </Suspense>
  );
}
