'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/app/AppShell';
import {
  TokenBadge,
  DashboardIsometricArt,
  DiscoverOrbsArt,
} from '@/components/ui/ProtocolIcons';
import { useWeb3Context } from '@/context/Web3Context';
import { PROTOCOL_METRICS } from '@/data/protocolData';

const Dashboard: React.FC = () => {
  const {
    account,
    connect,
    balances,
    positions,
    executeIbanTransfer,
    notify,
  } = useWeb3Context();

  const [ibanModal, setIbanModal] = useState<'deposit' | 'send' | null>(null);
  const [euroAmount, setEuroAmount] = useState<string>('2500');
  const [recipientIban, setRecipientIban] = useState<string>('DE89 3704 0044 0532 0130 00');

  const handleIbanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ibanModal) return;
    const amt = parseFloat(euroAmount) || 0;
    if (amt <= 0) return;
    await executeIbanTransfer(ibanModal, amt, recipientIban);
    setIbanModal(null);
  };

  return (
    <AppShell breadcrumbCurrent="Home">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =========================================================
            LEFT 8 COLUMNS: Greeting + TVL Banner + Opportunities + Optimizations
           ========================================================= */}
        <div className="lg:col-span-8 space-y-8">
          {/* Greeting */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#141414]">
              GM, fren! 👋
            </h1>
            <p className="text-sm text-zinc-500 mt-1.5 max-w-xl leading-relaxed">
              Welcome to Usual & FTUSDT. Connect your wallet to access the ecosystem, monitor your RWA & TRC-20/EVM assets, and manage positions in one place.
            </p>
          </div>

          {/* Main TVL & Redistribution Banner Card (exact match to app_usual_money.png) */}
          <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-xs overflow-hidden">
            {/* Top Isometric Graphic + TVL */}
            <div className="grid grid-cols-1 sm:grid-cols-12 items-center p-6 sm:p-8 pb-4">
              <div className="sm:col-span-5 space-y-2">
                <span className="text-sm font-medium text-zinc-500 border-b border-dotted border-zinc-400">
                  TVL
                </span>
                <p className="text-2xl sm:text-3xl font-bold text-[#141414] pt-1">
                  ${PROTOCOL_METRICS.currentTvl.toLocaleString()}
                </p>
                {account && (
                  <p className="text-xs font-medium text-emerald-600">
                    Your Portfolio: $
                    {(
                      (balances.USD0 ?? 0) +
                      (balances.bUSD0 ?? 0) +
                      positions.lockedUsualx6m +
                      positions.savingsUsd0
                    ).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                )}
              </div>
              <div className="sm:col-span-7 flex justify-end -mb-4">
                <DashboardIsometricArt />
              </div>
            </div>

            {/* Bottom Metrics Bar inside TVL Card */}
            <div className="px-6 sm:px-8 py-4 bg-[#FAFAFA] border-t border-zinc-200/70 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-5">
                <div>
                  <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                    Staking APY
                  </span>
                  <p className="text-sm font-bold text-[#141414] mt-0.5">10.0%</p>
                </div>
                <span className="text-zinc-300 text-lg font-light">/</span>
                <div>
                  <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                    Locking APY
                  </span>
                  <p className="text-sm font-bold text-purple-600 mt-0.5">16.0% – 27.0%</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-xs text-zinc-400 border-b border-dotted border-zinc-300">
                    Redistributed
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <TokenBadge symbol="USD0" size="xs" />
                    <span className="text-sm font-bold text-[#141414]">
                      ${PROTOCOL_METRICS.redistributed.toLocaleString()}
                    </span>
                  </div>
                </div>

                {account ? (
                  <button
                    type="button"
                    onClick={() =>
                      notify(
                        'Revenue Share Claimed',
                        'Claimed 142.80 USD0 + 890 USUAL from weekly Revenue Switch distribution.'
                      )
                    }
                    className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    Claim Yield
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => connect('simulated')}
                    className="px-5 py-2 rounded-full bg-[#141414] hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
                  >
                    Connect
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Split: Opportunities (Left) + Optimizations & Top Positions (Right) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Opportunities Column */}
            <div className="md:col-span-6 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold text-[#141414]">Opportunities</h2>
                <Link
                  href="/discover"
                  className="text-xs font-medium text-zinc-500 hover:text-[#141414] flex items-center gap-1"
                >
                  <span>View all</span>
                  <span>›</span>
                </Link>
              </div>

              <div className="rounded-3xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
                {/* Item 1: USUALx */}
                <div className="flex items-center justify-between gap-3 py-1.5">
                  <div className="flex items-center gap-3">
                    <TokenBadge symbol="USUALx" size="lg" />
                    <div>
                      <p className="text-sm font-semibold text-[#141414]">USUALx</p>
                      <p className="text-xs text-emerald-600 font-medium">Up to 27% APY (Lock)</p>
                    </div>
                  </div>
                  <Link
                    href="/swap?from=USUAL&to=USUALx"
                    className="px-4 py-1.5 rounded-xl bg-[#F1F3F3] hover:bg-zinc-200 text-xs font-semibold text-[#141414] transition-colors"
                  >
                    Get
                  </Link>
                </div>

                {/* Item 2: UZR - Jun 11, 28 */}
                <div className="flex items-center justify-between gap-3 py-1.5 border-t border-zinc-100 pt-3.5">
                  <div className="flex items-center gap-3">
                    <TokenBadge symbol="bUSD0" size="lg" />
                    <div>
                      <p className="text-sm font-semibold text-[#141414]">UZR - Jun 11, 28</p>
                      <p className="text-xs text-zinc-500">Fira bUSD0 Bond • 13.0% APY</p>
                    </div>
                  </div>
                  <Link
                    href="/swap?from=USD0&to=bUSD0"
                    className="px-4 py-1.5 rounded-xl bg-[#F1F3F3] hover:bg-zinc-200 text-xs font-semibold text-[#141414] transition-colors"
                  >
                    Get
                  </Link>
                </div>

                {/* Item 3: bUSD0 / USD0 */}
                <div className="flex items-center justify-between gap-3 py-1.5 border-t border-zinc-100 pt-3.5">
                  <div className="flex items-center gap-3">
                    <TokenBadge symbol="USD0" size="lg" />
                    <div>
                      <p className="text-sm font-semibold text-[#141414]">bUSD0 / USD0</p>
                      <p className="text-xs text-zinc-500">Uniswap V3 Pool • 6.6% APY</p>
                    </div>
                  </div>
                  <Link
                    href="/liquidity?pool=Uniswap-bUSD0-USD0"
                    className="px-4 py-1.5 rounded-xl bg-[#F1F3F3] hover:bg-zinc-200 text-xs font-semibold text-[#141414] transition-colors"
                  >
                    Get
                  </Link>
                </div>

                {/* Item 4: FTUSDT Flash Loans & Multi-Sig */}
                <div className="flex items-center justify-between gap-3 py-1.5 border-t border-zinc-100 pt-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
                      ⚡
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#141414]">FTUSDT Flash & CDP</p>
                      <p className="text-xs text-purple-600 font-medium">0.09% Flash Loan • 150% CDP</p>
                    </div>
                  </div>
                  <Link
                    href="/flash"
                    className="px-4 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-xs font-semibold text-purple-700 transition-colors"
                  >
                    Open
                  </Link>
                </div>
              </div>
            </div>

            {/* Optimizations & Top Positions Column */}
            <div className="md:col-span-6 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold text-[#141414]">
                  {account ? 'Top Positions' : 'Optimizations'}
                </h2>
                <Link
                  href="/discover"
                  className="text-xs font-medium text-zinc-500 hover:text-[#141414] flex items-center gap-1"
                >
                  <span>View all</span>
                  <span>›</span>
                </Link>
              </div>

              <div className="rounded-3xl bg-white border border-zinc-200/80 p-5 shadow-xs">
                {!account && (
                  <div className="flex flex-col items-center text-center py-3 border-b border-zinc-100 mb-3">
                    <div className="w-28 h-24 flex items-center justify-center">
                      <DiscoverOrbsArt />
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">You are currently disconnected</p>
                    <button
                      type="button"
                      onClick={() => connect('simulated')}
                      className="mt-2.5 px-5 py-1.5 rounded-full bg-[#141414] text-white text-xs font-semibold hover:bg-zinc-800"
                    >
                      Connect
                    </button>
                  </div>
                )}

                {/* Top Positions Table (from app_usual_money accessibility tree) */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-zinc-400 border-b border-zinc-100">
                        <th className="pb-2 font-medium">Asset</th>
                        <th className="pb-2 font-medium text-right">Position</th>
                        <th className="pb-2 font-medium text-right">APY</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      <tr>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <TokenBadge symbol="USUALx" size="sm" />
                            <div>
                              <p className="font-semibold text-[#141414]">USUALx</p>
                              <p className="text-[11px] text-zinc-400">Locked - 6 months</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <p className="font-semibold text-[#141414]">
                            ${positions.lockedUsualx6m.toLocaleString()}
                          </p>
                          <p className="text-[11px] text-zinc-400">1,254,265</p>
                        </td>
                        <td className="py-3 text-right font-bold text-emerald-600">23%</td>
                      </tr>

                      <tr>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <TokenBadge symbol="sUSD0" size="sm" />
                            <div>
                              <p className="font-semibold text-[#141414]">sUSD0</p>
                              <p className="text-[11px] text-zinc-400">Savings USD0</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <p className="font-semibold text-[#141414]">
                            ${positions.savingsUsd0.toLocaleString()}
                          </p>
                          <p className="text-[11px] text-zinc-400">84,542.26</p>
                        </td>
                        <td className="py-3 text-right font-bold text-emerald-600">17%</td>
                      </tr>

                      <tr>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <TokenBadge symbol="USUALx" size="sm" />
                            <div>
                              <p className="font-semibold text-[#141414]">USUALx</p>
                              <p className="text-[11px] text-zinc-400">Staked USUAL</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <p className="font-semibold text-[#141414]">
                            ${positions.stakedUsualx.toLocaleString()}
                          </p>
                          <p className="text-[11px] text-zinc-400">185,400</p>
                        </td>
                        <td className="py-3 text-right font-bold text-emerald-600">11%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            RIGHT 4 COLUMNS: My Ranking + My IBAN (matching app.usual.money)
           ========================================================= */}
        <div className="lg:col-span-4 space-y-6 lg:mt-12">
          {/* 1. My Ranking Card */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-semibold text-[#141414]">My Ranking</h2>
              <Link
                href="/swap?from=USUAL&to=USUALx"
                className="text-xs font-medium text-zinc-600 hover:text-[#141414] flex items-center gap-1"
              >
                <span>Get USUALx</span>
                <span>›</span>
              </Link>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-xs flex items-center justify-between gap-4">
              <div className="space-y-4">
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Track your USUALx position and access exclusive revenue-sharing perks.
                </p>
                {account && (
                  <p className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1 rounded-lg inline-block">
                    Rank #142 • {(balances.USUALx ?? 0).toLocaleString()} USUALx
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/swap?from=USUAL&to=USUALx&mode=lock"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100"
                  >
                    <span>⚡</span>
                    <span>Lock & Earn</span>
                  </Link>
                  <Link
                    href="/explore"
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                  >
                    Revenue Sharing
                  </Link>
                </div>
              </div>

              {/* 3D Podium Orb SVG */}
              <div className="w-20 h-20 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 96 96" className="w-20 h-20" fill="none">
                  <polygon points="48,54 84,68 48,84 12,68" fill="#27272A" />
                  <polygon points="12,68 48,84 48,92 12,76" fill="#141414" />
                  <polygon points="48,84 84,68 84,76 48,92" fill="#09090B" />
                  <circle cx="48" cy="40" r="22" fill="#F4F5F6" stroke="#141414" strokeWidth="1.5" />
                  <ellipse
                    cx="48"
                    cy="44"
                    rx="28"
                    ry="12"
                    transform="rotate(-18 48 44)"
                    stroke="#A855F7"
                    strokeWidth="4"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* 2. My IBAN Card (Euro SEPA Onramp/Offramp matching app_usual_money.png) */}
          <div className="space-y-2.5">
            <div className="px-1">
              <h2 className="text-base font-semibold text-[#141414]">My IBAN</h2>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 overflow-hidden shadow-xs">
              <div className="p-6 flex items-center justify-between gap-4">
                <div className="space-y-4">
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    Get your own IBAN and seamlessly top up or spend crypto in Euro (<strong className="text-[#141414]">EUR0 & FTUSDT</strong>).
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIbanModal('deposit')}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                    >
                      <span>+</span>
                      <span>Deposit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIbanModal('send')}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200 hover:bg-zinc-200 transition-colors"
                    >
                      <span>↗</span>
                      <span>Send</span>
                    </button>
                  </div>
                </div>

                {/* Globe & Coins Illustration */}
                <div className="w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 96 96" className="w-20 h-20" fill="none">
                    <circle cx="46" cy="44" r="24" fill="#F8FAFC" stroke="#141414" strokeWidth="1.5" />
                    <ellipse cx="46" cy="44" rx="12" ry="24" stroke="#141414" strokeWidth="1.2" />
                    <line x1="22" y1="44" x2="70" y2="44" stroke="#141414" strokeWidth="1.2" />
                    <polygon points="18,36 42,24 42,50 18,62" fill="#A855F7" opacity="0.85" />
                    <ellipse cx="64" cy="68" rx="14" ry="5" fill="#141414" />
                    <ellipse cx="64" cy="63" rx="14" ry="5" fill="#FFFFFF" stroke="#141414" strokeWidth="1.4" />
                  </svg>
                </div>
              </div>

              {/* Bottom IBAN Account Number & BIC Bar (from app_usual_money accessibility tree) */}
              <div className="px-6 py-4 bg-[#FAFAFA] border-t border-zinc-200/70 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] text-zinc-400">Account number (SEPA Instant)</p>
                  <p
                    className={`text-xs font-mono font-semibold text-[#141414] mt-0.5 ${
                      !account ? 'blur-[3px] select-none' : ''
                    }`}
                  >
                    IE64 IRCE 9205 0112 3456 78
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-zinc-400">Bank BIC</p>
                  <p
                    className={`text-xs font-mono font-semibold text-[#141414] mt-0.5 ${
                      !account ? 'blur-[3px] select-none' : ''
                    }`}
                  >
                    IRCEIE2DXXX
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive SEPA Instant IBAN Deposit / Send Modal */}
      {ibanModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIbanModal(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#141414]">
                  {ibanModal === 'deposit'
                    ? 'Deposit Euro via SEPA Instant'
                    : 'Send Euro via SEPA Instant'}
                </h3>
                <p className="text-xs text-zinc-500">
                  IBAN: IE64 IRCE 9205 0112 3456 78 • BIC: IRCEIE2DXXX
                </p>
              </div>
              <button
                onClick={() => setIbanModal(null)}
                className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleIbanSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">
                  Amount in EUR (€)
                </label>
                <input
                  type="number"
                  value={euroAmount}
                  onChange={(e) => setEuroAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-lg font-bold text-[#141414]"
                  min="10"
                  required
                />
                <p className="text-[11px] text-zinc-500 mt-1">
                  1 EUR = 1.00 EUR0 (0% conversion fee • Instant settlement)
                </p>
              </div>

              {ibanModal === 'send' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 mb-1">
                    Recipient IBAN
                  </label>
                  <input
                    type="text"
                    value={recipientIban}
                    onChange={(e) => setRecipientIban(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm font-mono text-[#141414]"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#141414] hover:bg-zinc-800 text-white text-sm font-semibold transition-colors"
              >
                {ibanModal === 'deposit'
                  ? `Simulate €${euroAmount || '0'} SEPA Deposit → Mint EUR0`
                  : `Burn ${euroAmount || '0'} EUR0 → Wire €${euroAmount || '0'} via SEPA`}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default Dashboard;
