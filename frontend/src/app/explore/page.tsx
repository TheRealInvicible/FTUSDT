'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/app/AppShell';
import { TokenBadge, UsualLogo } from '@/components/ui/ProtocolIcons';
import {
  TREASURY_BREAKDOWN,
  COLLATERAL_TABLE,
  CONTRACT_ADDRESSES,
} from '@/data/protocolData';

export default function ExplorePage() {
  const [viewMode, setViewMode] = useState<'tvl' | 'revenue'>('tvl');

  return (
    <AppShell breadcrumbCurrent="Explore">
      <div className="space-y-8">
        {/* =========================================================
            SECTION 1: PROTOCOL OVERVIEW + HYPE MILESTONE PROGRESS BAR
            (exact match to app_settle_explore.png)
           ========================================================= */}
        <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 sm:p-8 shadow-2xs space-y-6">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-100">
            <h1 className="text-lg font-bold text-[#141414]">Protocol Overview</h1>
            <div className="flex items-center gap-2">
              <span
                title="Dune Analytics"
                className="w-7 h-7 rounded-full bg-zinc-800 text-white flex items-center justify-center text-xs"
              >
                ◔
              </span>
              <span
                title="DefiLlama"
                className="w-7 h-7 rounded-full bg-[#141414] text-white flex items-center justify-center text-xs"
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

          {/* Toggle Pills + Next Milestone Badge */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('tvl')}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                  viewMode === 'tvl'
                    ? 'bg-white border-zinc-300 text-[#141414] shadow-2xs'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-500'
                }`}
              >
                TVL <strong className="ml-1">$540.66M</strong>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('revenue')}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                  viewMode === 'revenue'
                    ? 'bg-white border-zinc-300 text-[#141414] shadow-2xs'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-500'
                }`}
              >
                Revenue <strong className="ml-1">$22.21M</strong>
              </button>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-200 bg-white text-xs">
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                👻
              </span>
              <span className="font-semibold text-[#141414]">Next: GHO</span>
              <span className="text-zinc-500">$156.21m left</span>
            </div>
          </div>

          {/* Hype Grid Progress Track (matching app_settle_explore.png) */}
          <div className="pt-8 pb-4 relative">
            {/* Milestone Markers Above Bar */}
            <div className="relative h-10 mb-2">
              <div className="absolute left-[14%] -translate-x-1/2 flex items-center gap-1 bg-zinc-100 border border-zinc-200 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px]">
                  T
                </span>
                <span>102</span>
              </div>

              <div className="absolute left-[23%] -translate-x-1/2 flex flex-col items-center">
                <span className="w-6 h-6 rounded-full bg-emerald-900 text-white flex items-center justify-center text-[10px]">
                  🌴
                </span>
              </div>

              <div className="absolute left-[79%] -translate-x-1/2 flex flex-col items-center">
                <span className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-600 flex items-center justify-center text-xs">
                  👻
                </span>
              </div>

              <div className="absolute left-[88%] -translate-x-1/2 flex items-center gap-1 bg-zinc-100 border border-zinc-200 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[9px]">
                  $
                </span>
                <span>11</span>
              </div>

              <div className="absolute right-0 flex flex-col items-center">
                <span className="w-6 h-6 rounded-full bg-zinc-200 text-zinc-700 flex items-center justify-center text-[10px] font-bold">
                  ₮
                </span>
              </div>
            </div>

            {/* Progress Bar Track */}
            <div className="relative h-10 rounded-full bg-[#F1F3F4] p-1 flex items-center">
              <div
                className="h-8 rounded-full relative flex items-center justify-end pr-1 transition-all duration-500"
                style={{
                  width: viewMode === 'tvl' ? '33%' : '42%',
                  background:
                    'linear-gradient(90deg, #9333EA 0%, #EC4899 55%, #FB7185 100%)',
                  boxShadow: '0 0 24px rgba(236, 72, 153, 0.45)',
                }}
              >
                <div className="w-8 h-8 rounded-full bg-[#141414] border-2 border-white shadow-md flex items-center justify-center">
                  <UsualLogo className="w-4 h-4" dark={false} />
                </div>
              </div>
            </div>

            {/* Bottom Scale Labels */}
            <div className="relative flex items-center justify-between text-xs text-zinc-500 mt-4 font-medium">
              <span>$0</span>
              <span className="ml-[10%]">$512.67M</span>
              <span className="text-purple-600 font-bold">$540.66M</span>
              <span className="ml-[30%]">$696.88M</span>
              <span>$175.45B</span>
            </div>
          </div>
        </div>

        {/* =========================================================
            SECTION 2: DAO TREASURY ($28.93M) + TREASURY COVERAGE (134%)
            (exact match to app_settle_explore.png)
           ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: DAO Treasury Card */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-zinc-200/80 p-6 sm:p-8 shadow-2xs flex flex-col justify-between">
            <div className="flex items-start justify-between pb-6 border-b border-zinc-100">
              <div>
                <p className="text-sm font-medium text-zinc-600">DAO Treasury</p>
                <p className="text-3xl font-bold text-[#141414] mt-1">$28.93M</p>
              </div>
              <span className="text-xs text-zinc-400">Last updated: Nov 12, 2026</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-6 pt-6">
              {/* SVG Donut Chart */}
              <div className="sm:col-span-5 flex justify-center">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-44 h-44 -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#F1F3F4"
                      strokeWidth="14"
                    />
                    {/* ETH 38% */}
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#141414"
                      strokeWidth="14"
                      strokeDasharray="110 289"
                      strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                    {/* bUSD0 33% */}
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#15803D"
                      strokeWidth="14"
                      strokeDasharray="95 289"
                      strokeDashoffset="-114"
                      strokeLinecap="round"
                    />
                    {/* USD0 22% */}
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="14"
                      strokeDasharray="62 289"
                      strokeDashoffset="-213"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <UsualLogo className="w-8 h-8 opacity-20" dark />
                  </div>
                </div>
              </div>

              {/* Right Breakdown Rows */}
              <div className="sm:col-span-7 space-y-3">
                {TREASURY_BREAKDOWN.map((row) => (
                  <div
                    key={row.asset}
                    className="flex items-center justify-between py-2 px-3 rounded-2xl hover:bg-zinc-50 border border-zinc-100"
                  >
                    <div className="flex items-center gap-2.5">
                      <TokenBadge symbol={row.symbol} size="sm" />
                      <span className="text-xs font-semibold text-[#141414]">
                        {row.asset}
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200">
                      {row.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Treasury Coverage 134% Card */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-zinc-200/80 p-6 sm:p-8 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-8 flex flex-col justify-between h-full space-y-6">
              <div className="pb-6 border-b border-zinc-100">
                <p className="text-sm font-medium text-zinc-600">Treasury Coverage</p>
                <p className="text-3xl font-bold text-[#141414] mt-1">134%</p>
              </div>

              <div className="space-y-4">
                <p className="text-base font-medium text-[#141414] leading-snug">
                  Most protocols trade at 3-5x their treasury.
                  <br />
                  USUAL trades at 1x.
                </p>

                <Link
                  href="/swap?from=USDC&to=USUAL"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#141414] hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
                >
                  <TokenBadge symbol="USUAL" size="xs" />
                  <span>Get USUAL</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-zinc-100 text-xs">
                <div>
                  <p className="text-zinc-400">Ticker</p>
                  <p className="font-bold text-[#141414] mt-0.5">USUAL / FLASH</p>
                </div>
                <div>
                  <p className="text-zinc-400">Treasury</p>
                  <p className="font-bold text-[#141414] mt-0.5">$28.93M</p>
                </div>
                <div>
                  <p className="text-zinc-400">Market cap</p>
                  <p className="font-bold text-[#141414] mt-0.5">$21.46M</p>
                </div>
              </div>
            </div>

            {/* 3D Liquid Capsule Gauge */}
            <div className="sm:col-span-4 flex justify-center">
              <div className="w-28 h-64 rounded-full bg-gradient-to-b from-zinc-100 to-zinc-200 border border-zinc-300 p-1.5 flex flex-col justify-between items-center overflow-hidden shadow-inner relative">
                <div className="pt-4">
                  <UsualLogo className="w-7 h-7 opacity-25" dark />
                </div>
                <div className="w-full h-[68%] rounded-b-full bg-gradient-to-b from-zinc-800 to-[#09090B] flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  134%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            SECTION 3: TVL COLLATERALIZATION TABLE (100.39%) + MULTIORACLE
           ========================================================= */}
        <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-500">TVL Collateralization</p>
              <p className="text-3xl font-bold text-[#141414] mt-1">100.39%</p>
            </div>
            <span className="text-xs text-zinc-400">Last updated: November 12, 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 text-xs text-zinc-400">
                  <th className="py-3.5 px-4 font-medium">Asset</th>
                  <th className="py-3.5 px-4 font-medium">% of total</th>
                  <th className="py-3.5 px-4 font-medium">Collateral Backing</th>
                  <th className="py-3.5 px-4 font-medium text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {COLLATERAL_TABLE.map((row) => (
                  <tr key={row.asset} className="hover:bg-zinc-50/80">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <TokenBadge symbol={row.asset} size="md" />
                        <span className="font-semibold text-[#141414]">{row.asset}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-zinc-700">{row.sharePct}</td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {row.collateralTokens.map((ct) => (
                          <span
                            key={ct}
                            className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-xs font-medium text-zinc-700"
                          >
                            {ct}
                          </span>
                        ))}
                        {row.extraCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold">
                            +{row.extraCount}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-[#141414]">
                      ${row.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Deployed TRON Nile & EVM Contract Verification Footer */}
          <div className="pt-4 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">FTUSDT Token (FTUSDT.sol)</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.FTUSDT}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">UsualRWAEngine (UsualRWAEngine.sol)</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.RWA_ENGINE}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">$USUAL & USUALx (UsualGovernanceToken.sol)</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.USUAL_GOV_TOKEN}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">Pools & uUSCC++ Vault (UsualLiquidityVault.sol)</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.LIQUIDITY_VAULT}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">CollateralManager (CollateralManager.sol)</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.COLLATERAL_MANAGER}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">PriceOracle / MultiOracle</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.PRICE_ORACLE}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">DAO Governance (Governance.sol)</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.GOVERNANCE}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-zinc-400">InsurancePool (InsurancePool.sol)</p>
              <p className="font-mono font-semibold text-[#141414] mt-1 truncate">
                {CONTRACT_ADDRESSES.INSURANCE_POOL}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

