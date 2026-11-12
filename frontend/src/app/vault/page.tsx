'use client';

import React, { useState } from 'react';
import AppShell from '@/components/app/AppShell';
import { TokenBadge } from '@/components/ui/ProtocolIcons';
import { useWeb3Context } from '@/context/Web3Context';

export default function VaultPage() {
  const { account, connect, balances, positions, executeVaultAction } = useWeb3Context();

  const [tab, setTab] = useState<'deposit' | 'redeem'>('deposit');
  const [sectionTab, setSectionTab] = useState<'Overview' | 'Performance' | 'Composition' | 'Activity' | 'Details'>('Overview');
  const [amount, setAmount] = useState<string>('');
  const [howItWorksOpen, setHowItWorksOpen] = useState<boolean>(false);

  const handleVaultSubmit = async () => {
    if (!account) {
      await connect('simulated');
      return;
    }
    const amt = parseFloat(amount) || 1000;
    await executeVaultAction(tab, amt);
    setAmount('');
  };

  return (
    <AppShell breadcrumbParent="Invest" breadcrumbCurrent="Vaults">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =========================================================
            LEFT 8 COLUMNS: Lagoon x 9Summits Vault Details (matching app_settle_vault.png)
           ========================================================= */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Vault Header Card */}
          <div className="rounded-3xl bg-[#111115] text-white border border-zinc-800 p-7 sm:p-8 space-y-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-bold text-lg">
                  ∞
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-white">
                      Usual Invested USD0++ in USCC & USTB
                    </h1>
                    <span className="text-sm text-zinc-400 font-mono">uUSCC++</span>
                  </div>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/[0.06] border border-white/15 text-zinc-300">
                Market neutral crypto
              </span>
            </div>

            {/* Curator Pill */}
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-pink-500 to-orange-400 flex items-center justify-center text-[11px] font-bold">
                9S
              </span>
              <span className="text-sm font-semibold text-white">9Summits & Markov Labs</span>
            </div>

            <p className="text-sm text-zinc-400 leading-relaxed">
              This USD0++ / bFTUSDT invested vault maximizes your earning potential by reinvesting into Superstate protocol (USTB Short Duration US Government Securities & USCC Crypto Carry Fund), enabling users to accumulate both USUAL yield and Superstate yield.
            </p>

            {/* 5-Column Telemetry Grid matching app_settle_vault.png */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-white/10 text-xs">
              <div>
                <p className="text-zinc-500 uppercase tracking-wider">Chain</p>
                <div className="flex items-center gap-1.5 mt-2 font-semibold text-white text-sm">
                  <TokenBadge symbol="ETH" size="xs" />
                  <span>ETH / TRON</span>
                </div>
              </div>
              <div>
                <p className="text-zinc-500 uppercase tracking-wider">Deposit Token</p>
                <div className="flex items-center gap-1.5 mt-2 font-semibold text-white text-sm">
                  <TokenBadge symbol="bUSD0" size="xs" />
                  <span>USD0++</span>
                </div>
              </div>
              <div>
                <p className="text-zinc-500 uppercase tracking-wider">Total Deposited</p>
                <p className="mt-2 font-bold text-white text-base">
                  ${(2496540 + positions.vaultUuscc).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-zinc-500 uppercase tracking-wider">Net APR</p>
                <p className="mt-2 font-bold text-emerald-400 text-sm">ALL 7.36% ✨</p>
                <p className="text-zinc-400 text-xs mt-0.5">30D 7.20% ✨</p>
              </div>
              <div>
                <p className="text-zinc-500 uppercase tracking-wider">Status</p>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  ACTIVE
                </span>
              </div>
            </div>
          </div>

          {/* Expandable "Show how deposits & redemptions work" */}
          <div className="rounded-2xl bg-white border border-zinc-200/80 overflow-hidden">
            <button
              type="button"
              onClick={() => setHowItWorksOpen((o) => !o)}
              className="w-full py-3.5 px-6 text-center text-xs font-semibold text-zinc-600 hover:text-[#141414] flex items-center justify-center gap-2"
            >
              <span>👁</span>
              <span>Show how deposits & redemptions work</span>
              <span>{howItWorksOpen ? '▴' : '▾'}</span>
            </button>
            {howItWorksOpen && (
              <div className="px-6 pb-5 pt-2 border-t border-zinc-100 text-xs text-zinc-600 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 rounded-xl bg-zinc-50">
                  <p className="font-bold text-[#141414]">1. Request Deposit / Redeem</p>
                  <p className="mt-1">Submit USD0++ (bUSD0 / bFTUSDT) into the Lagoon asynchronous vault contract.</p>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50">
                  <p className="font-bold text-[#141414]">2. NAV Valuation Settlement</p>
                  <p className="mt-1">The Valuation Manager updates on-chain NAV within 2 days based on USTB + USCC holdings.</p>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50">
                  <p className="font-bold text-[#141414]">3. Claim uUSCC++ Shares</p>
                  <p className="mt-1">Shares accrue dual Superstate + USUAL rewards and are redeemable back into USD0++.</p>
                </div>
              </div>
            )}
          </div>

          {/* Vault Section Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
            {(['Overview', 'Performance', 'Composition', 'Activity', 'Details'] as const).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSectionTab(t)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    sectionTab === t
                      ? 'bg-[#141414] text-white'
                      : 'bg-white text-zinc-600 border border-zinc-200 hover:text-[#141414]'
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>

          {/* Strategy, Curator, Fees & Roles Card (from app_settle_vault accessibility tree) */}
          <div className="rounded-3xl bg-white border border-zinc-200/80 p-7 space-y-6 shadow-2xs">
            <div>
              <h2 className="text-base font-bold text-[#141414]">Strategy</h2>
              <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                Strategy overview: USD0++ is exchanged at 1:1 for USD0 on the primary market and reinvested into Superstate USCC (Crypto Carry Fund) & USTB (Short Duration US Government Securities Fund). Withdrawals are always processed in USD0++ / bFTUSDT.
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-100">
              <h2 className="text-base font-bold text-[#141414]">Curator — 9Summits</h2>
              <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                9Summits.io is an onchain asset manager specializing in decentralized finance (DeFi), curating risk-managed vaults across Lagoon Finance, Morpho, Euler, and Usual Protocol.
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-zinc-400">Management Fee</p>
                <p className="font-bold text-[#141414] mt-1">3.0%</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Performance Fee</p>
                <p className="font-bold text-[#141414] mt-1">20.0%</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Vault Address</p>
                <p className="font-mono text-xs font-semibold text-[#141414] mt-1">
                  0x8245…1d61
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Valuation Manager</p>
                <p className="font-mono text-xs font-semibold text-[#141414] mt-1">
                  0x9dcb…9ddb
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            RIGHT 4 COLUMNS: Deposit / Redeem Box (matching app_settle_vault.png)
           ========================================================= */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-3xl bg-[#111115] text-white border border-zinc-800 p-6 space-y-5 shadow-xl">
            {/* Deposit / Redeem Tabs */}
            <div className="grid grid-cols-2 bg-zinc-900 rounded-2xl p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setTab('deposit')}
                className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  tab === 'deposit' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400'
                }`}
              >
                Deposit
              </button>
              <button
                type="button"
                onClick={() => setTab('redeem')}
                className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  tab === 'redeem' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400'
                }`}
              >
                Redeem
              </button>
            </div>

            {/* Input Box */}
            <div className="rounded-2xl bg-[#18181E] border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-zinc-400">
                <span>{tab === 'deposit' ? 'DEPOSIT' : 'REDEEM'}</span>
                <span>Settlement: Within 2 days</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-full text-2xl font-bold text-white bg-transparent focus:outline-none placeholder:text-zinc-600"
                />
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 shrink-0">
                  <TokenBadge symbol="bUSD0" size="xs" />
                  <span className="text-xs font-semibold">USD0++</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
                <span>Your Vault Share: ${positions.vaultUuscc.toLocaleString()}</span>
                <button
                  type="button"
                  onClick={() => setAmount(String(balances.bUSD0 ?? 42500))}
                  className="text-blue-400 hover:text-blue-300 font-semibold"
                >
                  {(balances.bUSD0 ?? 0).toLocaleString()} USD0++ MAX
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleVaultSubmit}
              className="w-full py-3.5 rounded-xl bg-white hover:bg-zinc-200 text-[#111115] font-semibold text-sm transition-colors"
            >
              {!account
                ? 'Connect Wallet'
                : tab === 'deposit'
                ? `Deposit ${amount || '1,000'} USD0++ into Vault`
                : `Redeem ${amount || '1,000'} uUSCC++ Shares`}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

