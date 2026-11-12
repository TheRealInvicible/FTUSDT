'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { TokenBadge } from '@/components/ui/ProtocolIcons';
import { ECOSYSTEM_PARTNERS } from '@/data/protocolData';

const CATEGORIES = [
  'All',
  'Usual',
  'DEXs',
  'CEXs',
  'Money Markets',
  'Network',
  'Yield',
  'Vaults',
  'Bridge',
  'Oracle',
  'Security',
] as const;

export default function EcosystemPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredPartners = ECOSYSTEM_PARTNERS.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tag.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#050507] text-[#141414]">
      <Header />

      {/* Rounded Architectural Grid Canvas matching usual.money/ecosystem */}
      <main className="bg-[#F6F6F9] rounded-t-[40px] min-h-screen pb-24 relative overflow-hidden">
        {/* Subtle Architectural Perspective Grid Background */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(168,85,247,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(168,85,247,0.08) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1260px] px-6 lg:px-10 pt-16 sm:pt-20">
          {/* Header Block */}
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-purple-600">Ecosystem</p>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#141414] mt-2">
              Usual Everywhere
            </h1>
            <p className="text-base sm:text-lg text-zinc-500 mt-4 leading-relaxed">
              A comprehensive collection of resources, DeFi integrations, CEX venues, and smart contract modules to help you navigate and thrive within the Usual & FTUSDT protocol.
            </p>
          </div>

          {/* Category Filter Pills + Search */}
          <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? 'bg-[#141414] text-white border-[#141414] shadow-sm'
                        : 'bg-white/80 text-zinc-700 border-zinc-300 hover:border-zinc-400'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="w-full lg:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter ecosystem..."
                className="w-full px-4 py-2 rounded-full bg-white border border-zinc-300 text-xs text-[#141414] focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* 3-Column Cards Grid matching site_settle_ecosystem.png */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPartners.map((item) => {
              const isExternal = item.url.startsWith('http');
              return (
                <Link
                  key={item.id}
                  href={isExternal ? '/discover' : item.url}
                  className="group rounded-[28px] bg-white border border-zinc-200/80 p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-zinc-500 mb-5">{item.category}</p>
                    <div className="flex items-center gap-3">
                      <TokenBadge symbol={item.name} size="md" />
                      <h2 className="text-2xl font-bold tracking-tight text-[#141414] group-hover:text-purple-600 transition-colors">
                        {item.name}
                      </h2>
                    </div>
                    <div className="mt-3">
                      <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200/80">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-600 mt-4 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs font-semibold text-zinc-700">
                    <span>{item.category === 'Usual' ? 'Open in App' : 'Explore integration'}</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

