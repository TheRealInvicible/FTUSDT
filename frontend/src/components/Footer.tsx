'use client';

import React from 'react';
import Link from 'next/link';
import { UsualLogo } from '@/components/ui/ProtocolIcons';
import { CONTRACT_ADDRESSES } from '@/data/protocolData';

export default function Footer() {
  return (
    <footer className="bg-[#070709] text-white border-t border-white/10">
      <div className="mx-auto max-w-[1320px] px-6 py-16 lg:py-20">
        {/* Top Governance Banner inside Footer area */}
        <div className="mb-16 rounded-3xl bg-gradient-to-r from-[#111116] via-[#161324] to-[#111116] border border-white/10 p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-purple-500/15 text-purple-300 border border-purple-500/30 mb-3">
              On-Chain DAO & Revenue Switch
            </span>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Governed by you and +10,000 more stakers
            </h3>
            <p className="text-sm sm:text-base text-zinc-400 mt-2 max-w-xl">
              Make key decisions to guide Usual & FTUSDT’s protocol parameters, MultiOracle feeds, emergency circuit breakers, and 90% revenue redistribution.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/flash?tab=governance"
              className="px-5 py-2.5 rounded-full text-sm font-medium bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-colors"
            >
              See proposals
            </Link>
            <Link
              href="/dashboard"
              className="px-5 py-2.5 rounded-full text-sm font-medium bg-white text-[#09090B] hover:bg-zinc-200 transition-colors flex items-center gap-2 font-semibold"
            >
              <UsualLogo className="w-4 h-4" dark />
              Access app
            </Link>
          </div>
        </div>

        {/* 5-Column Directory matching usual.money */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 pb-14 border-b border-white/10">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <UsualLogo className="w-6 h-6" dark={false} />
              <span className="text-sm font-semibold tracking-[0.2em] uppercase">USUAL</span>
            </Link>
            <p className="text-xs text-zinc-400 mt-4 leading-relaxed">
              Redistributing the value monopolized by crypto giants. Powered by RWA Treasury Bills & FTUSDT TRC-20/EVM Smart Contracts.
            </p>
            <p className="text-[11px] font-mono text-zinc-500 mt-3 break-all">
              FTUSDT: {CONTRACT_ADDRESSES.FTUSDT}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-4">
              Usual
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Blog & Insights
                </Link>
              </li>
              <li>
                <Link href="/ecosystem" className="hover:text-white transition-colors">
                  Careers & Partners
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  My IBAN Banking
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-4">
              Protocol
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link href="/swap" className="hover:text-white transition-colors">
                  Exchange & Lock
                </Link>
              </li>
              <li>
                <Link href="/flash?tab=governance" className="hover:text-white transition-colors">
                  Governance (DAO)
                </Link>
              </li>
              <li>
                <Link href="/flash" className="hover:text-white transition-colors">
                  Flash Loans & Escrow
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Updates
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-4">
              Ecosystem
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link href="/ecosystem" className="hover:text-white transition-colors">
                  Ecosystem Directory
                </Link>
              </li>
              <li>
                <Link href="/discover" className="hover:text-white transition-colors">
                  Yield Opportunities
                </Link>
              </li>
              <li>
                <Link href="/liquidity" className="hover:text-white transition-colors">
                  Liquidity Pools
                </Link>
              </li>
              <li>
                <Link href="/vault" className="hover:text-white transition-colors">
                  Curated Vaults
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link href="/flash?tab=insurance" className="hover:text-white transition-colors">
                  Audits & Insurance Pool
                </Link>
              </li>
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  USD0 Risk Policy
                </Link>
              </li>
              <li>
                <Link href="/flash?tab=collateral" className="hover:text-white transition-colors">
                  Collateral Manager
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-4">
              Transparency
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  Protocol Overview
                </Link>
              </li>
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  Dune & Token Terminal
                </Link>
              </li>
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  RWA.xyz Reserve Proof
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Links */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-6">
            <span>© 2026 Usual · FTUSDT Protocol</span>
            <Link href="/explore" className="hover:text-zinc-300">
              Terms of Service
            </Link>
            <Link href="/explore" className="hover:text-zinc-300">
              Privacy Policy
            </Link>
          </div>
          <div className="flex items-center gap-5 text-zinc-400">
            <Link href="/explore" className="hover:text-white">
              DefiLlama
            </Link>
            <Link href="/explore" className="hover:text-white">
              CoinGecko
            </Link>
            <Link href="/flash" className="hover:text-white">
              TronScan / Etherscan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
