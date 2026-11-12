'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UsualLogo } from '@/components/ui/ProtocolIcons';
import { useWeb3Context } from '@/context/Web3Context';

interface AppShellProps {
  children: React.ReactNode;
  breadcrumbParent?: string;
  breadcrumbCurrent: string;
}

const INVEST_SUBROUTES = [
  { name: 'Discover', href: '/discover', desc: 'Onchain cash, earn modes & 27% APY locks' },
  { name: 'Exchange', href: '/swap', desc: 'Swap USD0, bUSD0, sUSD0, USUALx & FTUSDT' },
  { name: 'Liquidity', href: '/liquidity', desc: 'bUSD0 / USD0 & USD0 / USDC Concentrated Pools' },
  { name: 'Vaults', href: '/vault', desc: 'Lagoon x 9Summits Market-Neutral RWA Vaults' },
  { name: 'Flash & Contracts', href: '/flash', desc: 'Flash Loans, Multi-Sig Escrow, CDP & DAO' },
];

export default function AppShell({
  children,
  breadcrumbParent,
  breadcrumbCurrent,
}: AppShellProps) {
  const pathname = usePathname();
  const { account, walletType, setWalletModalOpen, balances } = useWeb3Context();
  const [investDropdownOpen, setInvestDropdownOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);

  const isHome = pathname === '/dashboard';
  const isExplore = pathname === '/explore';
  const isFlash = pathname === '/flash';
  const isInvest =
    pathname?.startsWith('/swap') ||
    pathname?.startsWith('/discover') ||
    pathname?.startsWith('/liquidity') ||
    pathname?.startsWith('/vault');

  return (
    <div className="min-h-screen bg-[#F4F5F6] text-[#141414] flex">
      {/* =========================================================
          LEFT FIXED ICON RAIL (exact match to app.usual.money)
         ========================================================= */}
      <aside className="hidden sm:flex flex-col items-center justify-between w-[68px] shrink-0 bg-white border-r border-zinc-200/80 py-5 fixed inset-y-0 left-0 z-40">
        <div className="flex flex-col items-center gap-6">
          {/* Top Usual Emblem */}
          <Link
            href="/"
            title="Back to Usual / FTUSDT Protocol Home"
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-zinc-100 transition-colors"
          >
            <UsualLogo className="w-6 h-6" dark />
          </Link>

          {/* Navigation Icons */}
          <nav className="flex flex-col items-center gap-2.5" aria-label="App Sidebar">
            {/* 1. Home (/dashboard) */}
            <Link
              href="/dashboard"
              title="Home Dashboard"
              className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isHome
                  ? 'bg-[#F1F3F3] text-[#141414] shadow-xs'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-[#141414]'
              }`}
            >
              {isHome && (
                <span className="absolute -left-[14px] w-1 h-5 rounded-r-full bg-[#141414]" />
              )}
              <svg className="w-5 h-5" fill={isHome ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1v-9.5z" />
              </svg>
            </Link>

            {/* 2. Invest (/discover, /swap, /liquidity, /vault) */}
            <Link
              href="/discover"
              title="Invest: Discover, Exchange, Liquidity & Vaults"
              className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isInvest
                  ? 'bg-[#F1F3F3] text-[#141414] shadow-xs'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-[#141414]'
              }`}
            >
              {isInvest && (
                <span className="absolute -left-[14px] w-1 h-5 rounded-r-full bg-[#141414]" />
              )}
              <svg className="w-5 h-5" fill={isInvest ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6c3.866 0 7 1.79 7 4v5c0 2.761-3.134 5-7 5s-7-2.239-7-5v-5c0-2.21 3.134-4 7-4zm0 0V3m-3 3h6" />
              </svg>
            </Link>

            {/* 3. Explore (/explore) */}
            <Link
              href="/explore"
              title="Explore Protocol Overview & Treasury"
              className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isExplore
                  ? 'bg-[#F1F3F3] text-[#141414] shadow-xs'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-[#141414]'
              }`}
            >
              {isExplore && (
                <span className="absolute -left-[14px] w-1 h-5 rounded-r-full bg-[#141414]" />
              )}
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <polygon points="14.5,9.5 9.5,11.5 7.5,16.5 12.5,14.5 14.5,9.5" fill={isExplore ? 'currentColor' : 'none'} />
              </svg>
            </Link>

            {/* 4. Flash & Smart Contracts (/flash) */}
            <Link
              href="/flash"
              title="FTUSDT Smart Contracts: Flash Loans, Multi-Sig, CDP & DAO"
              className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isFlash
                  ? 'bg-purple-100 text-purple-700 shadow-xs'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-[#141414]'
              }`}
            >
              {isFlash && (
                <span className="absolute -left-[14px] w-1 h-5 rounded-r-full bg-purple-600" />
              )}
              <svg className="w-5 h-5" fill={isFlash ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
              </svg>
            </Link>
          </nav>
        </div>

        {/* Bottom Resources & Support "..." Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setResourcesOpen((o) => !o)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-[#141414] transition-colors"
            aria-label="Resources & Support"
          >
            •••
          </button>

          {resourcesOpen && (
            <div className="absolute left-14 bottom-0 w-60 rounded-2xl bg-white border border-zinc-200 shadow-xl p-2 z-50 text-xs space-y-1">
              <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Resources & Support
              </p>
              <Link
                href="/"
                className="block px-3 py-2 rounded-xl hover:bg-zinc-100 font-medium text-[#141414]"
              >
                Usual Protocol Website
              </Link>
              <Link
                href="/ecosystem"
                className="block px-3 py-2 rounded-xl hover:bg-zinc-100 font-medium text-[#141414]"
              >
                Ecosystem Directory
              </Link>
              <Link
                href="/blog"
                className="block px-3 py-2 rounded-xl hover:bg-zinc-100 font-medium text-[#141414]"
              >
                Blog & V2 Research
              </Link>
              <Link
                href="/flash"
                className="block px-3 py-2 rounded-xl hover:bg-zinc-100 font-medium text-purple-600"
              >
                FTUSDT TRC-20 Contracts
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* =========================================================
          MAIN CONTENT AREA (offset by left sidebar)
         ========================================================= */}
      <div className="flex-1 sm:pl-[68px] flex flex-col min-h-screen">
        {/* Top Banner / Breadcrumb Header matching app.usual.money */}
        <header className="sticky top-0 z-30 h-16 bg-[#F4F5F6]/90 backdrop-blur-md border-b border-zinc-200/80 px-5 sm:px-8 flex items-center justify-between">
          {/* Breadcrumb + Route Switcher */}
          <nav aria-label="breadcrumb" className="relative flex items-center gap-2 text-sm">
            {breadcrumbParent && (
              <>
                <span className="text-zinc-400 font-medium">{breadcrumbParent}</span>
                <span className="text-zinc-300">›</span>
              </>
            )}
            <div className="relative">
              <button
                type="button"
                onClick={() => setInvestDropdownOpen((o) => !o)}
                className="flex items-center gap-1.5 font-semibold text-[#141414] hover:text-zinc-700 py-1"
              >
                <span>{breadcrumbCurrent}</span>
                <span className="text-xs text-zinc-400">▾</span>
              </button>

              {investDropdownOpen && (
                <div
                  className="absolute left-0 top-9 w-72 rounded-2xl bg-white border border-zinc-200 shadow-xl p-2 z-50 space-y-1"
                  onMouseLeave={() => setInvestDropdownOpen(false)}
                >
                  <Link
                    href="/dashboard"
                    onClick={() => setInvestDropdownOpen(false)}
                    className="block px-3.5 py-2 rounded-xl hover:bg-zinc-100"
                  >
                    <p className="text-xs font-semibold text-[#141414]">Home Dashboard</p>
                    <p className="text-[11px] text-zinc-500">Portfolio, Ranking & My IBAN</p>
                  </Link>
                  {INVEST_SUBROUTES.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setInvestDropdownOpen(false)}
                      className="block px-3.5 py-2 rounded-xl hover:bg-zinc-100"
                    >
                      <p className="text-xs font-semibold text-[#141414]">{item.name}</p>
                      <p className="text-[11px] text-zinc-500">{item.desc}</p>
                    </Link>
                  ))}
                  <Link
                    href="/explore"
                    onClick={() => setInvestDropdownOpen(false)}
                    className="block px-3.5 py-2 rounded-xl hover:bg-zinc-100"
                  >
                    <p className="text-xs font-semibold text-[#141414]">Explore Protocol</p>
                    <p className="text-[11px] text-zinc-500">TVL, 134% Treasury & Collateral</p>
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Right Quick Nav Pills + Connect Button */}
          <div className="flex items-center gap-2.5">
            <div className="hidden lg:flex items-center gap-1 bg-white border border-zinc-200/80 rounded-full p-1 text-xs font-medium">
              <Link
                href="/dashboard"
                className={`px-3 py-1 rounded-full transition-colors ${
                  pathname === '/dashboard'
                    ? 'bg-[#141414] text-white'
                    : 'text-zinc-600 hover:text-[#141414]'
                }`}
              >
                Home
              </Link>
              <Link
                href="/discover"
                className={`px-3 py-1 rounded-full transition-colors ${
                  pathname === '/discover'
                    ? 'bg-[#141414] text-white'
                    : 'text-zinc-600 hover:text-[#141414]'
                }`}
              >
                Discover
              </Link>
              <Link
                href="/swap"
                className={`px-3 py-1 rounded-full transition-colors ${
                  pathname === '/swap'
                    ? 'bg-[#141414] text-white'
                    : 'text-zinc-600 hover:text-[#141414]'
                }`}
              >
                Exchange
              </Link>
              <Link
                href="/liquidity"
                className={`px-3 py-1 rounded-full transition-colors ${
                  pathname === '/liquidity'
                    ? 'bg-[#141414] text-white'
                    : 'text-zinc-600 hover:text-[#141414]'
                }`}
              >
                Liquidity
              </Link>
              <Link
                href="/vault"
                className={`px-3 py-1 rounded-full transition-colors ${
                  pathname === '/vault'
                    ? 'bg-[#141414] text-white'
                    : 'text-zinc-600 hover:text-[#141414]'
                }`}
              >
                Vaults
              </Link>
              <Link
                href="/explore"
                className={`px-3 py-1 rounded-full transition-colors ${
                  pathname === '/explore'
                    ? 'bg-[#141414] text-white'
                    : 'text-zinc-600 hover:text-[#141414]'
                }`}
              >
                Explore
              </Link>
              <Link
                href="/flash"
                className={`px-3 py-1 rounded-full transition-colors ${
                  pathname === '/flash'
                    ? 'bg-purple-600 text-white'
                    : 'text-purple-700 hover:bg-purple-50'
                }`}
              >
                Flash & Contracts
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setWalletModalOpen(true)}
              className="px-4 py-2 rounded-full bg-[#141414] hover:bg-zinc-800 text-white text-xs font-semibold transition-all flex items-center gap-2 shadow-xs"
            >
              {account ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>
                    {account.slice(0, 6)}...{account.slice(-4)}
                  </span>
                  <span className="hidden sm:inline text-zinc-400 font-normal">
                    (${(balances.USD0 ?? 0).toLocaleString()} USD0)
                  </span>
                  {walletType === 'simulated' && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/30 text-purple-200">
                      DEMO
                    </span>
                  )}
                </>
              ) : (
                <span>Connect</span>
              )}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 mx-auto w-full max-w-[1340px] px-5 sm:px-8 py-8 pb-24">
          {children}
        </main>
      </div>
    </div>
  );
}

