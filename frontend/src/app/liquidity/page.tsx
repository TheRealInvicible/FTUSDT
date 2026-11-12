'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/app/AppShell';
import { TokenBadge } from '@/components/ui/ProtocolIcons';
import { useWeb3Context } from '@/context/Web3Context';

const POOLS = [
  {
    id: 'Uniswap-bUSD0-USD0',
    name: 'bUSD0 / USD0',
    tokenA: 'bUSD0',
    tokenB: 'USD0',
    rateText: '$0.9765 bUSD0 per USD0',
    description:
      'A capital-efficient liquidity pool that earns you trading fees and USUAL rewards from the bUSD0 / USD0 pair effortlessly.',
    netApy: '6.6%',
    tvl: '$3,527,328',
    usualApy: '5.1%',
    feesApy: '1.4%',
    feeTier: '0.01%',
    range: '0.92 - 1.00',
    compA: '27%',
    compB: '72%',
    contract: '0xABfC...EcDa',
  },
  {
    id: 'Uniswap-USD0-USDC',
    name: 'USD0 / USDC',
    tokenA: 'USD0',
    tokenB: 'USDC',
    rateText: '$0.9998 USD0 per USDC',
    description:
      'Concentrated stablecoin liquidity pair connecting primary USD0 & FTUSDT reserves with deep USDC institutional order flow.',
    netApy: '8.5%',
    tvl: '$1,771,428',
    usualApy: '6.9%',
    feesApy: '1.6%',
    feeTier: '0.01%',
    range: '0.999 - 1.001',
    compA: '51%',
    compB: '49%',
    contract: '0x73A1...aCF5',
  },
];

function LiquidityContent() {
  const searchParams = useSearchParams();
  const initialPoolId = searchParams.get('pool') || 'Uniswap-bUSD0-USD0';

  const { account, connect, balances, positions, executeLiquidityAction } = useWeb3Context();

  const [selectedPoolId, setSelectedPoolId] = useState(initialPoolId);
  const [amountA, setAmountA] = useState('');
  const [amountB, setAmountB] = useState('');
  const [actionMode, setActionMode] = useState<'deposit' | 'withdraw'>('deposit');

  const pool = POOLS.find((p) => p.id === selectedPoolId) || POOLS[0];

  const handleAction = async () => {
    if (!account) {
      await connect('simulated');
      return;
    }
    const a = parseFloat(amountA) || 500;
    const b = parseFloat(amountB) || 500;
    await executeLiquidityAction(pool.name, a, b, actionMode);
    setAmountA('');
    setAmountB('');
  };

  return (
    <AppShell breadcrumbParent="Invest" breadcrumbCurrent="Liquidity">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* =========================================================
            LEFT 7 COLUMNS: Pool Header, 4 Metric Cards, Position & Info
           ========================================================= */}
        <div className="lg:col-span-7 space-y-8">
          {/* Header & External Badges (matching app_settle_liquidity.png) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center -space-x-2">
                <TokenBadge symbol={pool.tokenA} size="lg" />
                <TokenBadge symbol={pool.tokenB} size="lg" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#141414]">
                {pool.name}
              </h1>
              <div className="flex items-center gap-1.5 ml-1">
                <span className="w-7 h-7 rounded-full bg-zinc-200/80 flex items-center justify-center text-xs font-bold">
                  ◈
                </span>
                <span className="w-7 h-7 rounded-full bg-[#141414] text-white flex items-center justify-center text-xs">
                  ⛓
                </span>
                <span className="w-7 h-7 rounded-full bg-pink-600 text-white flex items-center justify-center text-xs font-bold">
                  🦄
                </span>
              </div>
            </div>

            <p className="text-sm text-zinc-500 max-w-2xl leading-relaxed">
              {pool.description}
            </p>

            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-2xl font-bold text-[#141414]">
                {pool.rateText.split(' ')[0]}
              </span>
              <span className="text-xs text-zinc-400 font-medium">
                {pool.rateText.split(' ').slice(1).join(' ')}
              </span>
            </div>
          </div>

          {/* 4 Metric Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                Net APY
              </span>
              <p className="text-lg font-bold text-[#141414] mt-1.5">{pool.netApy}</p>
            </div>
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                Total Value Locked
              </span>
              <p className="text-lg font-bold text-[#141414] mt-1.5">{pool.tvl}</p>
            </div>
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                USUAL APY
              </span>
              <div className="flex items-center gap-1.5 mt-1.5">
                <TokenBadge symbol="USUAL" size="xs" />
                <span className="text-lg font-bold text-[#141414]">{pool.usualApy}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs">
              <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                Trading Fees APY
              </span>
              <div className="flex items-center gap-1.5 mt-1.5">
                <TokenBadge symbol="USD0" size="xs" />
                <span className="text-lg font-bold text-[#141414]">{pool.feesApy}</span>
              </div>
            </div>
          </div>

          {/* My Position Card */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-[#141414] px-1">My position</h2>
            <div className="relative rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs overflow-hidden">
              <div className="grid grid-cols-3 text-xs text-zinc-400 pb-3 border-b border-zinc-100">
                <span>Position</span>
                <span className="text-center">Range</span>
                <span className="text-right">Net APY</span>
              </div>

              <div
                className={`grid grid-cols-3 items-center pt-4 ${
                  !account ? 'blur-[4px] select-none opacity-60' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <TokenBadge symbol={pool.tokenA} size="md" />
                  <div>
                    <p className="text-sm font-bold text-[#141414]">
                      ${positions.lpBusd0Usd0.toLocaleString()}
                    </p>
                    <p className="text-xs text-zinc-500">Fixed Range</p>
                  </div>
                </div>
                <div className="text-center text-xs font-mono font-semibold text-zinc-700">
                  {pool.range}
                </div>
                <div className="text-right text-sm font-bold text-emerald-600">
                  {pool.netApy}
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
                    className="px-6 py-2 rounded-xl bg-[#141414] hover:bg-zinc-800 text-white text-xs font-semibold"
                  >
                    Connect
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Info Metadata Grid (matching app_settle_liquidity.png) */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-[#141414] px-1">Info</h2>
            <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="text-xs text-zinc-400">Fee Tier</p>
                <p className="font-semibold text-[#141414] mt-1">{pool.feeTier}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Protocol Fee</p>
                <p className="font-semibold text-[#141414] mt-1">None</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Exit Fee</p>
                <p className="font-semibold text-[#141414] mt-1">None</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Exit Currency</p>
                <p className="font-semibold text-[#141414] mt-1">
                  {pool.tokenA} & {pool.tokenB}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Reward Token</p>
                <p className="font-semibold text-[#141414] mt-1">USUAL / FLASH</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Claiming</p>
                <p className="font-semibold text-[#141414] mt-1">Instant</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Contract</p>
                <p className="font-mono text-xs font-semibold text-[#141414] mt-1">
                  {pool.contract} ↗
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Fixed Range</p>
                <p className="font-semibold text-[#141414] mt-1">{pool.range}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Composition</p>
                <p className="font-semibold text-[#141414] mt-1">
                  {pool.compA} {pool.tokenA} / {pool.compB} {pool.tokenB}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            RIGHT 5 COLUMNS: Dual-Token Deposit / Withdraw Box
           ========================================================= */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex bg-white border border-zinc-200 rounded-full p-1">
              <button
                type="button"
                onClick={() => setActionMode('deposit')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                  actionMode === 'deposit' ? 'bg-[#141414] text-white' : 'text-zinc-500'
                }`}
              >
                Deposit
              </button>
              <button
                type="button"
                onClick={() => setActionMode('withdraw')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                  actionMode === 'withdraw' ? 'bg-[#141414] text-white' : 'text-zinc-500'
                }`}
              >
                Withdraw
              </button>
            </div>
            <span className="text-sm text-zinc-400">⚙</span>
          </div>

          {/* Input 1: Token A */}
          <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs space-y-3">
            <p className="text-xs text-zinc-500">
              {actionMode === 'deposit' ? 'Deposit /' : 'Withdraw /'}
            </p>
            <div className="flex items-center justify-between gap-3">
              <input
                type="number"
                value={amountA}
                onChange={(e) => setAmountA(e.target.value)}
                placeholder="0.00"
                className="w-full text-3xl font-semibold text-[#141414] placeholder:text-zinc-300 focus:outline-none bg-transparent"
              />
              <div className="flex items-center gap-2 shrink-0">
                <TokenBadge symbol={pool.tokenA} size="md" />
                <span className="text-base font-bold text-[#141414]">{pool.tokenA}</span>
              </div>
            </div>
            <div className="flex justify-end text-xs text-zinc-400">
              <button
                type="button"
                onClick={() => setAmountA(String(balances[pool.tokenA] ?? 1000))}
                className="hover:text-[#141414]"
              >
                Balance: {(balances[pool.tokenA] ?? 0).toLocaleString()}
              </button>
            </div>
          </div>

          {/* Input 2: Token B */}
          <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs space-y-3">
            <p className="text-xs text-zinc-500">/ and</p>
            <div className="flex items-center justify-between gap-3">
              <input
                type="number"
                value={amountB}
                onChange={(e) => setAmountB(e.target.value)}
                placeholder="0.00"
                className="w-full text-3xl font-semibold text-[#141414] placeholder:text-zinc-300 focus:outline-none bg-transparent"
              />
              <div className="flex items-center gap-2 shrink-0">
                <TokenBadge symbol={pool.tokenB} size="md" />
                <span className="text-base font-bold text-[#141414]">{pool.tokenB}</span>
              </div>
            </div>
            <div className="flex justify-end text-xs text-zinc-400">
              <button
                type="button"
                onClick={() => setAmountB(String(balances[pool.tokenB] ?? 1000))}
                className="hover:text-[#141414]"
              >
                Balance: {(balances[pool.tokenB] ?? 0).toLocaleString()}
              </button>
            </div>
          </div>

          {/* Pool Selector Bar */}
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 shadow-2xs flex items-center justify-between">
            <select
              value={selectedPoolId}
              onChange={(e) => setSelectedPoolId(e.target.value)}
              className="px-3 py-1.5 rounded-full border border-zinc-200 text-xs font-semibold text-[#141414] bg-white focus:outline-none"
            >
              {POOLS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <div className="flex items-center -space-x-1.5">
                <TokenBadge symbol={pool.tokenA} size="xs" />
                <TokenBadge symbol={pool.tokenB} size="xs" />
                <TokenBadge symbol="USUAL" size="xs" />
              </div>
              <span className="text-sm font-bold text-[#141414]">{pool.netApy}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAction}
            className="w-full py-4 rounded-2xl bg-[#141414] hover:bg-zinc-800 text-white text-sm font-semibold transition-all"
          >
            {!account
              ? 'Connect'
              : actionMode === 'deposit'
              ? `Provide Liquidity to ${pool.name}`
              : `Withdraw Liquidity from ${pool.name}`}
          </button>
        </div>
      </div>
    </AppShell>
  );
}

export default function LiquidityPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading Liquidity Pool...</div>}>
      <LiquidityContent />
    </Suspense>
  );
}

