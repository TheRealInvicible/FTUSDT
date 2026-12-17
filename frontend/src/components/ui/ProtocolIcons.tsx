'use client';

import React from 'react';

export function UsualLogo({
  className = 'w-7 h-7',
  dark = true,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-label="Usual FTUSDT Logo">
      <circle
        cx="18"
        cy="18"
        r="15.5"
        stroke={dark ? '#141414' : '#FFFFFF'}
        strokeWidth="2.5"
        opacity="0.22"
      />
      <path
        d="M18 2.5C26.5604 2.5 33.5 9.43959 33.5 18C33.5 26.5604 26.5604 33.5 18 33.5C11.4 33.5 5.8 29.3 3.5 23.5"
        stroke={dark ? '#141414' : '#FFFFFF'}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <ellipse
        cx="18"
        cy="18"
        rx="8.5"
        ry="12.5"
        transform="rotate(-24 18 18)"
        stroke={dark ? '#141414' : '#FFFFFF'}
        strokeWidth="2.6"
      />
    </svg>
  );
}

export function TokenBadge({
  symbol,
  size = 'md',
}: {
  symbol: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}) {
  const dims =
    size === 'xs'
      ? 'w-5 h-5 text-[9px]'
      : size === 'sm'
        ? 'w-6 h-6 text-[10px]'
        : size === 'md'
          ? 'w-8 h-8 text-xs'
          : size === 'lg'
            ? 'w-10 h-10 text-sm'
            : 'w-12 h-12 text-base';

  const clean = symbol.replace(/[^a-zA-Z0-9+]/g, '').toUpperCase();

  if (clean.includes('USUALX') || clean.includes('FLASHX')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#0D0D11] shadow-sm`}
        style={{
          background:
            'radial-gradient(circle at 30% 30%, #27272A 0%, #09090B 70%)',
          boxShadow: 'inset 0 0 0 2px #EC4899, 0 0 10px rgba(236,72,153,0.35)',
        }}
      >
        <span className="w-[52%] h-[52%] rounded-full border-2 border-purple-300/90 block" />
      </div>
    );
  }

  if (clean.includes('USUAL') || clean.includes('FLASH')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#09090B] shadow-sm`}
        style={{
          boxShadow: 'inset 0 0 0 2px #A855F7, 0 0 8px rgba(168,85,247,0.3)',
        }}
      >
        <span className="w-[48%] h-[48%] rounded-full border-2 border-white/90 block" />
      </div>
    );
  }

  if (clean.includes('BUSD0') || clean.includes('USD0++') || clean.includes('BFTUSDT')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-emerald-600 text-white font-bold shadow-sm ring-2 ring-emerald-300/80`}
      >
        <span className="leading-none">$+</span>
      </div>
    );
  }

  if (clean.includes('SUSD0') || clean.includes('SFTUSDT')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-teal-600 text-white font-bold shadow-sm ring-2 ring-teal-200`}
      >
        <span className="leading-none">s$</span>
      </div>
    );
  }

  if (clean.includes('USD0') || clean.includes('FTUSDT')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#16A34A] text-white font-bold shadow-sm ring-2 ring-emerald-950/15`}
      >
        <span className="leading-none">$</span>
      </div>
    );
  }

  if (clean.includes('EUR0') || clean.includes('EURC')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#2563EB] text-white font-bold shadow-sm ring-2 ring-blue-200`}
      >
        <span className="leading-none">€</span>
      </div>
    );
  }

  if (clean.includes('ETH0') || clean.includes('ETH') || clean.includes('WSTETH')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#4F46E5] text-white font-bold shadow-sm ring-2 ring-indigo-200`}
      >
        <span className="leading-none">Ξ</span>
      </div>
    );
  }

  if (clean.includes('USDC')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#2775CA] text-white font-bold shadow-sm`}
      >
        <span className="leading-none">$</span>
      </div>
    );
  }

  if (clean.includes('USDT')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#26A17B] text-white font-bold shadow-sm`}
      >
        <span className="leading-none">₮</span>
      </div>
    );
  }

  if (clean.includes('TRX') || clean.includes('TRON')) {
    return (
      <div
        className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-[#EF0027] text-white font-bold shadow-sm`}
      >
        <span className="leading-none">T</span>
      </div>
    );
  }

  return (
    <div
      className={`${dims} relative rounded-full flex items-center justify-center shrink-0 bg-zinc-800 text-white font-semibold`}
    >
      <span className="leading-none">{clean.slice(0, 2)}</span>
    </div>
  );
}

/**
 * Isometric 3D Banner Illustration matching app.usual.money Home TVL card
 */
export function DashboardIsometricArt() {
  return (
    <svg
      viewBox="0 0 420 190"
      fill="none"
      className="w-full h-full max-h-[190px] select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Perspective Isometric Grid */}
      <g stroke="#E4E7E7" strokeWidth="1">
        <line x1="20" y1="160" x2="260" y2="60" />
        <line x1="60" y1="175" x2="300" y2="75" />
        <line x1="100" y1="190" x2="340" y2="90" />
        <line x1="150" y1="190" x2="390" y2="90" />
        <line x1="80" y1="70" x2="320" y2="170" />
        <line x1="120" y1="55" x2="360" y2="155" />
        <line x1="160" y1="40" x2="400" y2="140" />
      </g>

      {/* Dark Analytics Screen Tile */}
      <g transform="translate(95, 78)">
        <polygon points="0,30 62,0 62,56 0,86" fill="#141414" stroke="#27272A" strokeWidth="1.5" />
        <polyline
          points="6,66 20,52 34,55 48,32 58,22"
          fill="none"
          stroke="#A855F7"
          strokeWidth="2"
        />
        <polygon
          points="6,66 20,52 34,55 48,32 58,22 58,52 6,78"
          fill="url(#chartGrad)"
          opacity="0.35"
        />
      </g>

      {/* Isometric Vault Cube */}
      <g transform="translate(185, 52)">
        <polygon points="42,0 84,20 42,40 0,20" fill="#FFFFFF" stroke="#141414" strokeWidth="1.5" />
        <polygon points="0,20 42,40 42,88 0,68" fill="#F4F5F6" stroke="#141414" strokeWidth="1.5" />
        <polygon points="42,40 84,20 84,68 42,88" fill="#141414" />
        <ellipse cx="42" cy="20" rx="14" ry="7" fill="#141414" />
        {/* Floating Card entering Vault */}
        <polygon
          points="32,-26 56,-14 44,12 20,0"
          fill="#FFFFFF"
          stroke="#141414"
          strokeWidth="1.4"
        />
        <rect x="14" y="42" width="16" height="14" transform="skewY(24)" fill="#F59E0B" />
      </g>

      {/* Iconic Usual Orb & Rings */}
      <g transform="translate(275, 44)">
        <ellipse
          cx="48"
          cy="86"
          rx="44"
          ry="19"
          fill="none"
          stroke="#A855F7"
          strokeWidth="5"
          opacity="0.85"
        />
        <ellipse
          cx="48"
          cy="95"
          rx="42"
          ry="18"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="4.5"
          opacity="0.9"
        />
        <circle
          cx="48"
          cy="52"
          r="34"
          fill="url(#orbGrad)"
          stroke="#141414"
          strokeWidth="1.5"
        />
        <ellipse
          cx="52"
          cy="48"
          rx="12"
          ry="18"
          transform="rotate(-24 52 48)"
          stroke="#141414"
          strokeWidth="4"
        />
      </g>

      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="orbGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="75%" stopColor="#F1F3F3" />
          <stop offset="100%" stopColor="#D4D8D8" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Discover 3D Orbs Funnel Illustration matching app.usual.money/discover
 */
export function DiscoverOrbsArt() {
  return (
    <svg viewBox="0 0 220 180" fill="none" className="w-44 h-36 select-none" aria-hidden="true">
      {/* Base shadow & cylinder */}
      <ellipse cx="116" cy="142" rx="58" ry="24" fill="#141414" />
      <ellipse cx="108" cy="134" rx="58" ry="24" fill="#FFFFFF" stroke="#141414" strokeWidth="1.6" />
      <ellipse cx="108" cy="122" rx="44" ry="16" fill="#141414" />
      {/* Floating Crypto Orbs */}
      <circle cx="80" cy="96" r="20" fill="#F1F3F3" stroke="#141414" strokeWidth="1.5" />
      <circle cx="132" cy="98" r="20" fill="#F1F3F3" stroke="#141414" strokeWidth="1.5" />
      <circle cx="104" cy="108" r="21" fill="#FFFFFF" stroke="#141414" strokeWidth="1.5" />
      <circle cx="84" cy="56" r="21" fill="#FFFFFF" stroke="#141414" strokeWidth="1.5" />
      <text x="77" y="62" fill="#141414" fontSize="14" fontWeight="bold">
        ≡
      </text>
      <circle cx="122" cy="50" r="21" fill="#FFFFFF" stroke="#141414" strokeWidth="1.5" />
      <text x="115" y="56" fill="#141414" fontSize="14" fontWeight="bold">
        ₿
      </text>
      <circle cx="110" cy="78" r="22" fill="#FFFFFF" stroke="#141414" strokeWidth="1.6" />
      <text x="103" y="84" fill="#16A34A" fontSize="15" fontWeight="bold">
        $
      </text>
      <circle cx="144" cy="74" r="19" fill="#FFFFFF" stroke="#141414" strokeWidth="1.5" />
      <text x="138" y="80" fill="#141414" fontSize="13" fontWeight="bold">
        ₮
      </text>
      {/* Accent Purple Spheres */}
      <circle cx="52" cy="124" r="13" fill="#A855F7" stroke="#141414" strokeWidth="1.4" />
      <circle cx="154" cy="44" r="10" fill="#A855F7" stroke="#141414" strokeWidth="1.4" />
    </svg>
  );
}

