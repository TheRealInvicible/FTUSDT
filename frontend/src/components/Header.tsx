'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UsualLogo } from '@/components/ui/ProtocolIcons';
import { useWeb3Context } from '@/context/Web3Context';

export default function Header() {
  const pathname = usePathname();
  const { account, setWalletModalOpen } = useWeb3Context();
  const [exploreDropdownOpen, setExploreDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#050507]/95 backdrop-blur-md border-b border-white/[0.06] text-white">
      <nav
        className="mx-auto max-w-[1380px] px-5 sm:px-8 h-16 flex items-center justify-between"
        aria-label="Global"
      >
        {/* Left Brand */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <UsualLogo className="w-6 h-6" dark={false} />
            <span className="text-sm font-semibold tracking-[0.22em] uppercase text-white">
              USUAL
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 border border-white/10">
              FTUSDT v2
            </span>
          </Link>
        </div>

        {/* Center Navigation Links (matching usual.money) */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link
            href="/"
            className={`transition-colors ${
              pathname === '/' ? 'text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Home
          </Link>
          <Link
            href="/blog"
            className={`transition-colors ${
              pathname?.startsWith('/blog') ? 'text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Blog
          </Link>
          <Link
            href="/ecosystem"
            className={`transition-colors ${
              pathname?.startsWith('/ecosystem') ? 'text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Ecosystem
          </Link>

          {/* Explore Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setExploreDropdownOpen(true)}
            onMouseLeave={() => setExploreDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setExploreDropdownOpen((o) => !o)}
              className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors py-2"
            >
              <span>Explore</span>
              <span className="text-[10px] opacity-70">▾</span>
            </button>
            {exploreDropdownOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 pt-2 w-64 z-50">
                <div className="rounded-2xl bg-[#111115] border border-white/10 p-2 shadow-2xl space-y-1">
                  <Link
                    href="/dashboard"
                    className="block px-3.5 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors"
                  >
                    <p className="text-xs font-semibold text-white">App Dashboard</p>
                    <p className="text-[11px] text-zinc-400">Monitor assets, IBAN & yield</p>
                  </Link>
                  <Link
                    href="/discover"
                    className="block px-3.5 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors"
                  >
                    <p className="text-xs font-semibold text-white">Discover Opportunities</p>
                    <p className="text-[11px] text-zinc-400">Earn modes, vaults & 27% APY locks</p>
                  </Link>
                  <Link
                    href="/swap"
                    className="block px-3.5 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors"
                  >
                    <p className="text-xs font-semibold text-white">Exchange & Mint</p>
                    <p className="text-[11px] text-zinc-400">Swap USD0, bUSD0, USUALx & FTUSDT</p>
                  </Link>
                  <Link
                    href="/explore"
                    className="block px-3.5 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors"
                  >
                    <p className="text-xs font-semibold text-white">Protocol Transparency</p>
                    <p className="text-[11px] text-zinc-400">TVL, 134% Treasury & MultiOracle</p>
                  </Link>
                  <Link
                    href="/flash"
                    className="block px-3.5 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors"
                  >
                    <p className="text-xs font-semibold text-purple-300">Flash & Smart Contracts</p>
                    <p className="text-[11px] text-zinc-400">Flash Loans, Multi-Sig, CDP & DAO</p>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right CTA Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => setWalletModalOpen(true)}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-zinc-200 transition-colors"
          >
            {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Connect Wallet'}
          </button>
          <Link
            href="/dashboard"
            className="px-4 py-1.5 rounded-full text-xs font-medium bg-[#141418] hover:bg-zinc-800 text-white border border-white/20 shadow-inner transition-all"
          >
            Access App
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/dashboard"
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 border border-white/20 text-white"
          >
            Access App
          </Link>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="p-2 rounded-lg text-zinc-300 hover:text-white"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#09090D] border-b border-white/10 px-6 py-4 space-y-2 text-sm">
          <Link href="/" onClick={() => setMobileOpen(false)} className="block py-2 text-white">
            Home
          </Link>
          <Link href="/blog" onClick={() => setMobileOpen(false)} className="block py-2 text-zinc-300">
            Blog
          </Link>
          <Link href="/ecosystem" onClick={() => setMobileOpen(false)} className="block py-2 text-zinc-300">
            Ecosystem
          </Link>
          <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="block py-2 text-zinc-300">
            App Interface
          </Link>
          <Link href="/discover" onClick={() => setMobileOpen(false)} className="block py-2 text-zinc-300">
            Discover Yield
          </Link>
          <Link href="/swap" onClick={() => setMobileOpen(false)} className="block py-2 text-zinc-300">
            Swap & Lock
          </Link>
          <Link href="/explore" onClick={() => setMobileOpen(false)} className="block py-2 text-zinc-300">
            Protocol Overview
          </Link>
          <Link href="/flash" onClick={() => setMobileOpen(false)} className="block py-2 text-purple-300">
            Flash Loans & Smart Contracts
          </Link>
        </div>
      )}
    </header>
  );
}
