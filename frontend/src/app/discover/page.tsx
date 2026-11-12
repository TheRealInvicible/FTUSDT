'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/app/AppShell';
import { TokenBadge, DiscoverOrbsArt } from '@/components/ui/ProtocolIcons';
import { OPPORTUNITIES_LIST } from '@/data/protocolData';

const QUICK_PILLS = [
  { label: 'USUALx', symbol: 'USUALx', href: '/swap?from=USUAL&to=USUALx' },
  { label: 'USD0', symbol: 'USD0', href: '/swap?from=USDC&to=USD0' },
  { label: 'EUR0', symbol: 'EUR0', href: '/swap?from=EUR0&to=sEUR0' },
  { label: 'ETH0', symbol: 'ETH0', href: '/swap?from=ETH&to=ETH0' },
  { label: 'Liquidity', symbol: 'bUSD0', href: '/liquidity', tint: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
  { label: 'Vaults', symbol: 'USUAL', href: '/vault', tint: 'bg-blue-50 border-blue-200 text-blue-900' },
  { label: 'Flash Protocol ↗', symbol: 'FTUSDT', href: '/flash', tint: 'bg-purple-50 border-purple-200 text-purple-900' },
];

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const categories = [
    'All',
    'Usual / FTUSDT',
    'Money Markets',
    'Liquidity Pools',
    'Vaults',
    'Flash Protocol',
  ];

  const filtered = OPPORTUNITIES_LIST.filter((item) => {
    const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchQuery =
      !searchQuery ||
      item.asset.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sublabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.protocol.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  }).sort((a, b) => {
    const apyA = a.apy ?? -1;
    const apyB = b.apy ?? -1;
    return sortDesc ? apyB - apyA : apyA - apyB;
  });

  return (
    <AppShell breadcrumbParent="Invest" breadcrumbCurrent="Discover">
      <div className="space-y-10">
        {/* =========================================================
            TOP HERO + SEARCH BAR + 3D ORBS FUNNEL (app_settle_discover.png)
           ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
          <div className="lg:col-span-8 space-y-6">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141414] leading-tight">
              Discover <span className="text-zinc-500">onchain cash,</span>
              <br />
              <span className="bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600 bg-clip-text text-transparent">
                earn modes,
              </span>{' '}
              <span className="text-zinc-500">vaults,</span> and more.
            </h1>

            {/* Search Input with / badge */}
            <div className="relative max-w-2xl">
              <div className="flex items-center bg-white border border-purple-200/90 rounded-full px-4 py-3 shadow-[0_4px_24px_rgba(168,85,247,0.08)] focus-within:border-purple-400 transition-colors">
                <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 mr-3 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search asset, protocol, or vault..."
                  className="w-full text-sm text-[#141414] placeholder:text-zinc-400 focus:outline-none bg-transparent"
                />
                <span className="px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-400 text-xs font-mono">
                  /
                </span>
              </div>
            </div>

            {/* Quick Navigation Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_PILLS.map((pill) => (
                <Link
                  key={pill.label}
                  href={pill.href}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all hover:-translate-y-0.5 ${
                    pill.tint || 'bg-white border-zinc-200/90 text-[#141414] hover:border-zinc-300'
                  }`}
                >
                  <TokenBadge symbol={pill.symbol} size="xs" />
                  <span>{pill.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Right 3D Orbs Illustration */}
          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <DiscoverOrbsArt />
          </div>
        </div>

        {/* =========================================================
            OPPORTUNITIES TABLE SECTION (app_settle_discover.png)
           ========================================================= */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 px-1">
            <h2 className="text-sm font-semibold text-[#141414]">Opportunities</h2>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">Categories:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3.5 py-1.5 rounded-full bg-white border border-zinc-200 text-xs font-semibold text-[#141414] focus:outline-none shadow-2xs"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 text-xs text-zinc-400">
                    <th className="py-4 px-6 font-medium">Asset</th>
                    <th className="py-4 px-6 font-medium text-right">Total Value Locked</th>
                    <th className="py-4 px-6 font-medium text-center">Protocol</th>
                    <th className="py-4 px-6 font-medium">Category</th>
                    <th className="py-4 px-6 font-medium text-right">
                      <button
                        type="button"
                        onClick={() => setSortDesc((s) => !s)}
                        className="inline-flex items-center gap-1 hover:text-[#141414]"
                      >
                        <span>APY</span>
                        <span>{sortDesc ? '↓' : '↑'}</span>
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-zinc-50/90 transition-colors group"
                    >
                      <td className="py-4 px-6">
                        <Link href={item.href} className="flex items-center gap-3.5">
                          <TokenBadge symbol={item.iconSymbol} size="md" />
                          <div>
                            <p className="font-semibold text-[#141414] group-hover:text-purple-600 transition-colors">
                              {item.asset}
                            </p>
                            <p className="text-xs text-zinc-400">{item.sublabel}</p>
                          </div>
                        </Link>
                      </td>

                      <td className="py-4 px-6 text-right font-medium text-[#141414]">
                        <Link href={item.href}>
                          ${item.tvl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Link>
                      </td>

                      <td className="py-4 px-6 text-center">
                        <Link href={item.href} className="inline-flex items-center justify-center">
                          <span className="px-2.5 py-1 rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">
                            {item.protocol}
                          </span>
                        </Link>
                      </td>

                      <td className="py-4 px-6">
                        <Link href={item.href} className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
                          <span className="w-2 h-2 rounded-full bg-purple-400" />
                          <span>{item.category}</span>
                        </Link>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <Link href={item.href} className="inline-flex items-center justify-end gap-2">
                          <div className="flex items-center -space-x-1.5">
                            {item.rewardTokens.map((rt) => (
                              <TokenBadge key={rt} symbol={rt} size="xs" />
                            ))}
                          </div>
                          <span className="font-bold text-[#141414] text-base">
                            {item.apy !== null ? `${item.apy}%` : '--'}
                          </span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

