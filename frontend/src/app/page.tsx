'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { UsualLogo, TokenBadge } from '@/components/ui/ProtocolIcons';
import {
  PROTOCOL_METRICS,
  ECOSYSTEM_PARTNERS,
  FAQ_ITEMS,
  CONTRACT_ADDRESSES,
} from '@/data/protocolData';
import { useWeb3Context } from '@/context/Web3Context';

export default function Home() {
  const { balances, executeSwap, createFlashTx } = useWeb3Context();

  // Supercharge toggle (USD0 <-> bUSD0)
  const [isSupercharged, setIsSupercharged] = useState(false);

  // Rotating auditor badge in Hero hardware terminal
  const [auditorIdx, setAuditorIdx] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setAuditorIdx((prev) => (prev + 1) % PROTOCOL_METRICS.auditors.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  // Interactive "Try Me" Workbench state (matching usual.money landing widget)
  const [workbenchTab, setWorkbenchTab] = useState<'Swap' | 'Stake' | 'Unstake' | 'Flash' | 'Provide'>('Swap');
  const [spendToken, setSpendToken] = useState<'USDC' | 'USDT' | 'USD0' | 'USUAL'>('USDC');
  const [spendAmount, setSpendAmount] = useState<string>('1000.00');
  const [approvalMode, setApprovalMode] = useState<'one-time' | 'unlimited'>('one-time');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const receiveSymbol =
    workbenchTab === 'Swap'
      ? 'USD0'
      : workbenchTab === 'Stake'
      ? 'bUSD0'
      : workbenchTab === 'Unstake'
      ? 'USDC'
      : workbenchTab === 'Flash'
      ? 'FTUSDT (Escrow)'
      : 'bUSD0/USD0 LP';

  const numericAmount = parseFloat(spendAmount) || 0;
  const receiveAmount =
    workbenchTab === 'Swap'
      ? (numericAmount * 1.0001).toFixed(2)
      : workbenchTab === 'Stake'
      ? (numericAmount * 1.024).toFixed(2)
      : numericAmount.toFixed(2);

  const handleWorkbenchAction = async () => {
    if (numericAmount <= 0) return;
    if (workbenchTab === 'Flash') {
      await createFlashTx(
        CONTRACT_ADDRESSES.GOVERNANCE,
        numericAmount,
        60,
        1,
        2,
        'Landing Workbench Instant Flash Transfer'
      );
    } else {
      const target =
        workbenchTab === 'Swap' ? 'USD0' : workbenchTab === 'Stake' ? 'bUSD0' : 'USDC';
      await executeSwap(spendToken, target, numericAmount);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-purple-500 selection:text-white">
      <Header />

      <main>
        {/* =========================================================
            SECTION 1: OBSIDIAN HERO + TELEMETRY TERMINAL (usual.money)
           ========================================================= */}
        <section className="relative overflow-hidden pt-10 pb-24 lg:pt-16 lg:pb-32 bg-[#070709]">
          {/* Subtle radial background glow */}
          <div
            className="pointer-events-none absolute right-[8%] top-[12%] w-[520px] h-[520px] rounded-full opacity-25 blur-[130px]"
            style={{
              background: 'radial-gradient(circle, #A855F7 0%, #3B82F6 50%, transparent 80%)',
            }}
          />

          <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Headline & CTA */}
              <div className="lg:col-span-7 space-y-8">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs text-zinc-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Usual V2 + FTUSDT Smart Contract Suite Live</span>
                  <Link href="/flash" className="text-purple-300 hover:underline font-medium ml-1">
                    Explore Contracts →
                  </Link>
                </div>

                <h1 className="text-4xl sm:text-6xl lg:text-[66px] font-bold tracking-[-0.035em] leading-[1.04] text-white">
                  Redistributing
                  <br />
                  the value monopolized
                  <br />
                  <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span>by crypto</span>
                    {/* Overlapping Legacy Stablecoin Icons (USDC, USDT, TUSD) */}
                    <span className="inline-flex items-center -space-x-2.5 px-1 align-middle">
                      <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#2775CA] border-2 border-[#070709] flex items-center justify-center text-lg font-bold shadow-lg">
                        $
                      </span>
                      <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#26A17B] border-2 border-[#070709] flex items-center justify-center text-lg font-bold opacity-85 shadow-lg">
                        ₮
                      </span>
                      <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#786655] border-2 border-[#070709] flex items-center justify-center text-base font-bold opacity-70 shadow-lg">
                        €
                      </span>
                    </span>
                    <span>giants</span>
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
                  A secure, decentralized issuer that takes back the value captured by crypto giants, and redistributes 90% of revenue to the community through{' '}
                  <span className="text-white font-medium">$USUAL</span> &{' '}
                  <span className="text-emerald-400 font-medium">FTUSDT</span>.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/dashboard"
                    className="group inline-flex items-center gap-3 px-7 py-4 rounded-full bg-[#121216] hover:bg-[#1A1A22] text-white border border-white/20 shadow-[0_0_25px_rgba(255,255,255,0.06)] transition-all text-base font-medium"
                  >
                    <UsualLogo className="w-5 h-5" dark={false} />
                    <span>Access app</span>
                  </Link>
                  <Link
                    href="/discover"
                    className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 border border-white/10 transition-all text-sm font-medium"
                  >
                    <span>Explore Opportunities (up to 27% APY)</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Iconic Hardware Telemetry Terminal (exact match to usual.money) */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[410px]">
                  {/* Side Hardware Pins */}
                  <div className="hidden sm:flex flex-col gap-12 absolute -left-3.5 top-16 z-0">
                    <span className="w-4 h-3 rounded-l-full border border-zinc-700 bg-zinc-900" />
                    <span className="w-4 h-3 rounded-l-full border border-zinc-700 bg-zinc-900" />
                    <span className="w-4 h-3 rounded-l-full border border-zinc-700 bg-zinc-900" />
                  </div>
                  <div className="hidden sm:flex flex-col gap-12 absolute -right-3.5 top-16 z-0">
                    <span className="w-4 h-3 rounded-r-full border border-zinc-700 bg-zinc-900" />
                    <span className="w-4 h-3 rounded-r-full border border-zinc-700 bg-zinc-900" />
                    <span className="w-4 h-3 rounded-r-full border border-zinc-700 bg-zinc-900" />
                  </div>

                  {/* Outer Metallic Bezel */}
                  <div className="relative z-10 rounded-[28px] bg-[#141419] border-2 border-zinc-700/80 p-4 shadow-[0_25px_80px_rgba(0,0,0,0.85)]">
                    {/* Inner CRT / OLED Telemetry Screen */}
                    <div className="rounded-[20px] bg-[#0B0B0E] border border-white/10 p-6 space-y-6">
                      {/* Current TVL */}
                      <div>
                        <p className="text-sm text-zinc-400 font-medium">Current TVL</p>
                        <p className="text-3xl sm:text-[34px] font-bold tracking-tight text-white mt-1 font-mono">
                          ${PROTOCOL_METRICS.currentTvl.toLocaleString()}
                        </p>
                      </div>

                      {/* Middle Row: DAO Treasury & Market Cap */}
                      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
                        <div>
                          <p className="text-xs text-zinc-400">DAO Treasury</p>
                          <p className="text-xl font-bold text-white mt-1">$28.94M</p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-400">Market Cap</p>
                          <p className="text-xl font-bold text-white mt-1">$21.46M</p>
                        </div>
                      </div>

                      {/* Bottom Row: Staking APY & Locking APY */}
                      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
                        <div>
                          <p className="text-xs text-zinc-400">Staking APY</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xl font-bold text-white">10%</span>
                            <TokenBadge symbol="USUALx" size="xs" />
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-400">Locking APY</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xl font-bold text-white">16% – 27%</span>
                            <TokenBadge symbol="USD0" size="xs" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Sub-Module: Redistributed Counter + Audited Badge */}
                    <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                      {/* Left Attached Mini-Monitor: Redistributed */}
                      <div className=" -ml-6 rounded-2xl bg-[#18181F] border-2 border-zinc-700 p-3.5 shadow-xl min-w-[175px]">
                        <div className="rounded-xl bg-[#09090C] border border-white/10 px-4 py-2.5 text-center">
                          <p className="text-[11px] text-zinc-400">Redistributed</p>
                          <p className="text-lg font-bold text-white mt-0.5">$22.18M</p>
                        </div>
                      </div>

                      {/* Right Audit Badge */}
                      <div className="flex flex-col items-end pr-2">
                        <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-purple-950/80 text-purple-300 border border-purple-500/40">
                          Audited 20 times
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-2">
                          <span>By</span>
                          <span className="w-4 h-4 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] text-emerald-400">
                            ✓
                          </span>
                          <span className="text-zinc-200 font-medium transition-all">
                            {PROTOCOL_METRICS.auditors[auditorIdx]}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION 2: LIGHT ARCHITECTURAL CANVAS (Why Usual & Products)
           ========================================================= */}
        <section className="bg-[#F7F8FA] text-[#141414] rounded-t-[40px] -mt-6 relative z-20 pt-20 pb-24 border-t border-zinc-200">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10 space-y-28">
            {/* WHY USUAL */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <span className="text-xs font-semibold uppercase tracking-widest text-purple-600">
                  Why Usual & FTUSDT
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#141414] mt-3 leading-[1.1]">
                  Rebuilding Finance
                  <br />
                  for{' '}
                  <span className="line-through text-zinc-400 decoration-purple-500 decoration-2">
                    Insiders
                  </span>{' '}
                  <span className="text-purple-600">Users.</span>
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-4 text-base sm:text-lg text-zinc-600 leading-relaxed">
                <p>
                  Today’s stablecoin issuers operate like centralized commercial banks—accumulating vast liquidity in Treasury Bills while keeping 100% of the yield for shareholders and rarely distributing value back to users. Meanwhile, legacy tokenomics have fallen short, benefiting insiders at the expense of long-term holders.
                </p>
                <p className="text-[#141414] font-medium">
                  By giving users ownership of the protocol, Usual & FTUSDT ensure value circulates within the community, not just among a few. Every dollar in the system builds real, shared rewards—with <span className="text-purple-600 font-bold">90% of protocol value</span> going back to users.
                </p>
              </div>
            </div>

            {/* OUR PRODUCTS: BUILDING BLOCKS OF THE NEW ERA */}
            <div className="space-y-10">
              <div className="max-w-3xl">
                <span className="text-xs font-semibold uppercase tracking-widest text-purple-600">
                  Our products
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#141414] mt-2">
                  Building blocks of the new era
                </h2>
                <p className="text-base sm:text-lg text-zinc-600 mt-4">
                  <strong className="text-[#141414]">USD0 / FTUSDT</strong> for stability,{' '}
                  <strong className="text-[#141414]">bUSD0</strong> for growth, and{' '}
                  <strong className="text-[#141414]">$USUAL</strong> for governance and revenue-sharing—strengthened by our native{' '}
                  <strong className="text-[#141414]">0.09% Atomic Flash Loans</strong>,{' '}
                  <strong className="text-[#141414]">Multi-Sig Escrow</strong>, and curated{' '}
                  <strong className="text-[#141414]">Market-Neutral Vaults</strong>.
                </p>
              </div>

              {/* Product Pills Bar */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                  <TokenBadge symbol="USD0" size="sm" />
                  <span className="text-sm font-semibold">USD0 / FTUSDT Stablecoin</span>
                </div>
                <span className="text-zinc-400 font-bold">+</span>
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                  <TokenBadge symbol="bUSD0" size="sm" />
                  <span className="text-sm font-semibold">bUSD0 Liquid RWA Bond</span>
                </div>
                <span className="text-zinc-400 font-bold">+</span>
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                  <TokenBadge symbol="USUAL" size="sm" />
                  <span className="text-sm font-semibold">$USUAL Revenue Token</span>
                </div>
                <span className="text-zinc-400 font-bold">+</span>
                <Link
                  href="/vault"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 hover:bg-purple-100 transition-colors"
                >
                  <span className="text-sm font-semibold">Yield Optimizer Vaults</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-200 font-bold">
                    LIVE
                  </span>
                </Link>
                <Link
                  href="/flash"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
                >
                  <span className="text-sm font-semibold">Flash Loans & Multi-Sig</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-200 font-bold">
                    TRC-20 / EVM
                  </span>
                </Link>
              </div>

              {/* Interactive Supercharge USD0 <-> bUSD0 Showcase Card */}
              <div className="rounded-3xl bg-white border border-zinc-200/90 shadow-xl overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <TokenBadge symbol={isSupercharged ? 'bUSD0' : 'USD0'} size="lg" />
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                            {isSupercharged ? 'Liquid Staking RWA Bond' : '1:1 RWA Fiat Stablecoin'}
                          </span>
                          <h3 className="text-2xl sm:text-3xl font-bold text-[#141414]">
                            {isSupercharged
                              ? 'bUSD0 (USD0++ / bFTUSDT)'
                              : 'USD0, The Ultimate Fiat Stablecoin'}
                          </h3>
                        </div>
                      </div>
                      <p className="text-zinc-600 leading-relaxed text-base">
                        {isSupercharged
                          ? 'bUSD0 is the liquid staking version of USD0/FTUSDT, acting like a programmable savings account for Real-World Assets with a 4-year maturity, $0.92 floor parity protection, and continuous $USUAL yield rewards.'
                          : "The world's first RWA stablecoin that aggregates US Treasury Bill tokens and 150% overcollateralized on-chain reserves, providing a secure & permissionless bankruptcy-remote solution unlinked to traditional bank deposits."}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-100">
                      <div>
                        <p className="text-xs text-zinc-500">TVL</p>
                        <p className="text-2xl font-bold text-[#141414] mt-0.5">
                          {isSupercharged ? '$489.00M' : '$538.91M'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">% Collateralization</p>
                        <p className="text-2xl font-bold text-emerald-600 mt-0.5">100.39%</p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">Target Yield APY</p>
                        <p className="text-2xl font-bold text-purple-600 mt-0.5">
                          {isSupercharged ? '13.0% APY' : '4.0% – 17%'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Supercharge Toggle Panel */}
                  <div className="lg:col-span-5 bg-gradient-to-br from-[#0D0D12] to-[#171524] text-white p-8 sm:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold uppercase tracking-wider text-purple-300">
                          Supercharge USD0
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsSupercharged((s) => !s)}
                          className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${
                            isSupercharged ? 'bg-emerald-500' : 'bg-zinc-700'
                          }`}
                          aria-label="Toggle Supercharge bUSD0"
                        >
                          <span
                            className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                              isSupercharged ? 'translate-x-6' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                      <p className="text-sm text-zinc-300 mt-3 leading-relaxed">
                        Toggle to discover <strong>bUSD0</strong>, a liquid staking version of USD0/FTUSDT acting like a savings account for Real-World Assets.
                      </p>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                      <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                        Secured by AA-Grade RWA & On-Chain Collateral
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {['USYC', 'M0', 'USDtb', 'USTB', 'ONDO', 'TRX-CDP (150%)'].map((item) => (
                          <span
                            key={item}
                            className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/15 text-white"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                      <div className="pt-2">
                        <Link
                          href={isSupercharged ? '/swap?from=USD0&to=bUSD0' : '/swap?from=USDC&to=USD0'}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
                        >
                          <span>{isSupercharged ? 'Mint bUSD0 Now' : 'Get USD0 / FTUSDT'}</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3 Bottom Feature Columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-200 bg-zinc-50/70 border-t border-zinc-200">
                  <div className="p-6 sm:p-8">
                    <h4 className="text-base font-bold text-[#141414]">Efficient & Composable</h4>
                    <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                      Backed 1:1, USD0 and FTUSDT are transferable, permissionless, and seamlessly integrate into Curve, Uniswap, Morpho, Pendle, and TRON DeFi.
                    </p>
                  </div>
                  <div className="p-6 sm:p-8">
                    <h4 className="text-base font-bold text-[#141414]">Fully Collateralized</h4>
                    <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                      Collateralized by diversified short-term US T-Bills and 150% overcollateralized vaults, eliminating fractional-reserve commercial bank risks.
                    </p>
                  </div>
                  <div className="p-6 sm:p-8">
                    <h4 className="text-base font-bold text-[#141414]">Safe and Insured</h4>
                    <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                      Protected by our on-chain <code className="text-xs bg-zinc-200 px-1.5 py-0.5 rounded">InsurancePool.sol</code> funded by protocol revenue to shield holders in any systemic crisis.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* =========================================================
                SECTION 3: REVENUE-BASED TOKEN ($USUAL / $FLASH)
               ========================================================= */}
            <div className="rounded-3xl bg-[#0B0B0F] text-white p-8 sm:p-12 border border-zinc-800 shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-xs font-medium text-purple-300">
                    <TokenBadge symbol="USUAL" size="xs" />
                    <span>$USUAL & $USUALx Tokenomics</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    The Revenue-Based Token at the Heart of Usual
                  </h2>
                  <p className="text-zinc-400 text-base leading-relaxed">
                    $USUAL rewards adoption and usage, aligning incentives with contributors to fuel protocol growth. Staking into <strong className="text-white">USUALx</strong> and locking for 1 to 12 months activates direct USD0 revenue redistribution.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/swap?from=USUAL&to=USUALx"
                      className="px-5 py-2.5 rounded-full bg-white text-[#09090B] font-semibold text-sm hover:bg-zinc-200 transition-colors"
                    >
                      Stake USUAL → USUALx
                    </Link>
                    <Link
                      href="/explore"
                      className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-medium border border-white/15 transition-colors"
                    >
                      View 134% Treasury Coverage
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                  <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                    <p className="text-xs text-zinc-400">USUALx Liquid / Lock APY</p>
                    <p className="text-3xl font-bold text-purple-400 mt-2">10% – 27%</p>
                    <p className="text-xs text-zinc-500 mt-1">Paid weekly in USD0 + USUAL</p>
                  </div>
                  <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                    <p className="text-xs text-zinc-400">4-Year Cash Flow</p>
                    <p className="text-3xl font-bold text-emerald-400 mt-2">$88.72M</p>
                    <p className="text-xs text-zinc-500 mt-1">90% redistributed to community</p>
                  </div>
                  <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                    <p className="text-xs text-zinc-400">Staked Supply</p>
                    <p className="text-3xl font-bold text-white mt-2">62.44%</p>
                    <p className="text-xs text-zinc-500 mt-1">Locked in USUALx & lUSUALx</p>
                  </div>
                  <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                    <p className="text-xs text-zinc-400">Burned Supply</p>
                    <p className="text-3xl font-bold text-amber-400 mt-2">17.31%</p>
                    <p className="text-xs text-zinc-500 mt-1">From early unstake & redemption</p>
                  </div>
                </div>
              </div>
            </div>

            {/* =========================================================
                SECTION 4: INTERACTIVE "TRY ME" WORKBENCH (usual.money)
               ========================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-semibold">
                  Interactive Live Preview · Try me
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141414]">
                  Swap, Stake, Lock, or Schedule Multi-Sig Flash Transfers in Seconds
                </h2>
                <p className="text-zinc-600 text-base leading-relaxed">
                  Test the Usual & FTUSDT interface right here—or launch the full application to manage RWA bonds, 12-month USUALx locks, personal Euro IBAN transfers, and 0.09% atomic flash loans.
                </p>
                <div className="space-y-2.5 pt-2 text-sm text-zinc-700">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                    <span>One-time or unlimited ERC-20 / TRC-20 token approvals</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                    <span>Zero protocol minting fee on primary USD0 / FTUSDT issuance</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                    <span>Direct integration with FTUSDT.sol & CollateralManager.sol</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-3xl bg-white border border-zinc-200/90 shadow-xl p-6 sm:p-8 space-y-6">
                  {/* Top Action Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-100">
                    <div className="flex flex-wrap gap-1.5">
                      {(['Swap', 'Stake', 'Unstake', 'Flash', 'Provide'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setWorkbenchTab(tab)}
                          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                            workbenchTab === tab
                              ? 'bg-[#141414] text-white shadow-sm'
                              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                    <span className="text-xs font-mono text-zinc-400">Network fee: Free (Sponsored)</span>
                  </div>

                  {/* Spend Input Box */}
                  <div className="rounded-2xl bg-[#F4F6F6] p-4 border border-zinc-200/70">
                    <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
                      <span>Spend</span>
                      <span>
                        Balance: {(balances[spendToken] ?? 225500.78).toLocaleString()} {spendToken}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <input
                        type="number"
                        value={spendAmount}
                        onChange={(e) => setSpendAmount(e.target.value)}
                        className="w-full bg-transparent text-2xl font-bold text-[#141414] focus:outline-none"
                        placeholder="1000.00"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setSpendAmount(String(balances[spendToken] ?? 225500.78))
                          }
                          className="px-2 py-1 rounded-md bg-zinc-200 hover:bg-zinc-300 text-[11px] font-semibold text-zinc-700"
                        >
                          Max
                        </button>
                        <select
                          value={spendToken}
                          onChange={(e) =>
                            setSpendToken(
                              e.target.value as 'USDC' | 'USDT' | 'USD0' | 'USUAL'
                            )
                          }
                          className="px-3 py-2 rounded-full bg-white border border-zinc-200 text-sm font-semibold text-[#141414] shadow-sm focus:outline-none"
                        >
                          <option value="USDC">USDC</option>
                          <option value="USDT">USDT</option>
                          <option value="USD0">USD0</option>
                          <option value="USUAL">USUAL</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Receive Output Box */}
                  <div className="rounded-2xl bg-[#F4F6F6] p-4 border border-zinc-200/70">
                    <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
                      <span>Receive (Estimated)</span>
                      <span>1 {spendToken} ≈ 1.0001 {receiveSymbol}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-2xl font-bold text-[#141414]">{receiveAmount}</p>
                      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-zinc-200 shadow-sm">
                        <TokenBadge symbol={receiveSymbol} size="xs" />
                        <span className="text-sm font-semibold text-[#141414]">{receiveSymbol}</span>
                      </div>
                    </div>
                  </div>

                  {/* One-time vs Unlimited Approval Selector (from usual.money accessibility tree) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setApprovalMode('one-time')}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        approvalMode === 'one-time'
                          ? 'border-[#141414] bg-zinc-900/5'
                          : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#141414]">Approve one-time only</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        One-time approval to transfer {spendAmount || '0'} {spendToken}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setApprovalMode('unlimited')}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        approvalMode === 'unlimited'
                          ? 'border-[#141414] bg-zinc-900/5'
                          : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#141414]">Approve unlimited amount</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Skip approval step on future {spendToken} transactions
                      </p>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleWorkbenchAction}
                    className="w-full py-4 rounded-2xl bg-[#141414] hover:bg-zinc-800 text-white font-semibold text-sm transition-all shadow-md"
                  >
                    Confirm & Execute ({approvalMode === 'one-time' ? 'One-Time Approval' : 'Unlimited Approval'})
                  </button>
                </div>
              </div>
            </div>

            {/* =========================================================
                SECTION 5: ECOSYSTEM PREVIEW ("Usual Everywhere")
               ========================================================= */}
            <div className="space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-purple-600">
                    Ecosystem
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#141414] mt-2">
                    Usual Everywhere
                  </h2>
                  <p className="text-base text-zinc-600 mt-2 max-w-xl">
                    We partner with the best platforms and ecosystems in DeFi and CeFi to unlock the full potential of USD0, bUSD0, USUAL, and FTUSDT.
                  </p>
                </div>
                <Link
                  href="/ecosystem"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#141414] text-white text-sm font-medium hover:bg-zinc-800 transition-colors shrink-0"
                >
                  <span>Explore all the ecosystem</span>
                  <span>→</span>
                </Link>
              </div>

              {/* Ecosystem Stats Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-6 rounded-2xl bg-white border border-zinc-200/80">
                  <p className="text-3xl font-bold text-[#141414]">+30</p>
                  <p className="text-xs text-zinc-500 mt-1">Integrated Projects</p>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-zinc-200/80">
                  <p className="text-3xl font-bold text-[#141414]">3</p>
                  <p className="text-xs text-zinc-500 mt-1">Supported Chains (ETH, ARB, TRON)</p>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-zinc-200/80">
                  <p className="text-3xl font-bold text-[#141414]">+30</p>
                  <p className="text-xs text-zinc-500 mt-1">Yield Opportunities</p>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-zinc-200/80">
                  <p className="text-3xl font-bold text-emerald-600">20x</p>
                  <p className="text-xs text-zinc-500 mt-1">Independent Security Audits</p>
                </div>
              </div>

              {/* Featured Partner Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {ECOSYSTEM_PARTNERS.slice(4, 10).map((partner) => (
                  <Link
                    key={partner.id}
                    href={partner.url.startsWith('http') ? '/ecosystem' : partner.url}
                    className="group rounded-3xl bg-white border border-zinc-200/90 p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-zinc-500 mb-4">
                        <span>{partner.category}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                          {partner.tag}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-[#141414] group-hover:text-purple-600 transition-colors">
                        {partner.name}
                      </h3>
                      <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                        {partner.description}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs font-semibold text-zinc-800">
                      <span>View integration</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* =========================================================
                SECTION 6: FAQ ACCORDION (usual.money)
               ========================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-6">
              <div className="lg:col-span-4 space-y-4">
                <span className="text-xs font-semibold uppercase tracking-widest text-purple-600">
                  FAQ
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141414]">
                  Frequently asked questions
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Find the answers you need to confidently navigate and succeed with Usual & FTUSDT.
                </p>
                <div className="pt-2">
                  <Link
                    href="/explore"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-purple-600 hover:text-purple-700"
                  >
                    <span>Explore full protocol documentation</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-3">
                {FAQ_ITEMS.map((item, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div
                      key={item.question}
                      className="rounded-2xl bg-white border border-zinc-200/90 overflow-hidden transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
                      >
                        <h3 className="text-base font-semibold text-[#141414]">{item.question}</h3>
                        <span className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-700 font-medium shrink-0">
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-4">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
