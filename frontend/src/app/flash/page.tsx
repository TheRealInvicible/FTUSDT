'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/app/AppShell';
import { useWeb3Context } from '@/context/Web3Context';
import { CONTRACT_ADDRESSES } from '@/data/protocolData';

type FlashTabId = 'flashtx' | 'flashloan' | 'collateral' | 'insurance' | 'governance';
type ProposalTypeOption =
  | 'PARAMETER_CHANGE'
  | 'ORACLE_CHANGE'
  | 'PROTOCOL_UPGRADE'
  | 'EMERGENCY_ACTION';

function FlashContent() {
  const searchParams = useSearchParams();
  const rawTab = searchParams.get('tab');
  const initialTab: FlashTabId =
    rawTab === 'flashtx' ||
    rawTab === 'flashloan' ||
    rawTab === 'collateral' ||
    rawTab === 'insurance' ||
    rawTab === 'governance'
      ? rawTab
      : 'flashtx';

  const {
    collateralPosition,
    flashTransactions,
    loans,
    insuranceClaims,
    proposals,
    lockCollateralAndMint,
    burnAndWithdrawCollateral,
    createFlashTx,
    approveFlashTx,
    executeFlashTx,
    cancelFlashTx,
    executeAtomicFlashLoan,
    createFixedLoan,
    repayFixedLoan,
    submitInsuranceClaim,
    payInsurancePremium,
    createGovernanceProposal,
    voteOnProposal,
  } = useWeb3Context();

  const [activeTab, setActiveTab] = useState<
    'flashtx' | 'flashloan' | 'collateral' | 'insurance' | 'governance'
  >(initialTab);

  // Flash Transaction Form State
  const [txRecipient, setTxRecipient] = useState(CONTRACT_ADDRESSES.GOVERNANCE);
  const [txAmount, setTxAmount] = useState('15000');
  const [txWindow, setTxWindow] = useState('120');
  const [txDelay, setTxDelay] = useState('5');
  const [txApprovals, setTxApprovals] = useState('2');
  const [txPurpose, setTxPurpose] = useState('RWA Yield Treasury Settlement');

  // Atomic Flash Loan Form State
  const [flReceiver, setFlReceiver] = useState(CONTRACT_ADDRESSES.COLLATERAL_MANAGER);
  const [flAmount, setFlAmount] = useState('250000');
  const [flStrategy, setFlStrategy] = useState('USTB / USD0 Parity Arbitrage & Collateral Rebalance');

  // Collateral & Fixed-Term Loan State
  const [colDepositAmt, setColDepositAmt] = useState('15000');
  const [colMintAmt, setColMintAmt] = useState('10000');
  const [burnAmt, setBurnAmt] = useState('5000');
  const [withdrawAmt, setWithdrawAmt] = useState('7500');
  const [loanPrincipal, setLoanPrincipal] = useState('20000');
  const [loanTermDays, setLoanTermDays] = useState('90');

  // Insurance State
  const [claimAmt, setClaimAmt] = useState('5000');
  const [claimReason, setClaimReason] = useState('Oracle heartbeat latency slippage coverage');
  const [coverageAmt, setCoverageAmt] = useState('50000');

  // Governance State
  const [propType, setPropType] = useState<
    'PARAMETER_CHANGE' | 'EMERGENCY_ACTION' | 'PROTOCOL_UPGRADE' | 'ORACLE_CHANGE'
  >('PARAMETER_CHANGE');
  const [propParam, setPropParam] = useState('collateralRatio');
  const [propValue, setPropValue] = useState('145%');
  const [propDesc, setPropDesc] = useState(
    'Optimize minimum CDP collateral ratio from 150% to 145% for T-Bill backed positions.'
  );

  return (
    <AppShell breadcrumbParent="Smart Contracts" breadcrumbCurrent="FTUSDT Flash & Governance Suite">
      <div className="space-y-8">
        {/* Top Banner */}
        <div className="rounded-3xl bg-[#111116] text-white p-7 sm:p-8 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-xs font-semibold text-purple-300">
              <span>⚡ FTUSDT.sol + CollateralManager.sol + InsurancePool.sol + Governance.sol</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Programmable Flash Transactions, Atomic Flash Loans & On-Chain Risk Engine
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Direct interface to our custom Solidity smart contracts deployed on TRON Nile & EVM—combining Usual’s RWA revenue-sharing model with multi-sig time-windowed transfers, 0.09% atomic flash loans, 150% CDPs, and on-chain insurance.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 text-xs">
            <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
              <p className="text-zinc-400">Flash Loan Fee</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">0.09%</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
              <p className="text-zinc-400">Min CDP Ratio</p>
              <p className="text-xl font-bold text-purple-400 mt-0.5">150.0%</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'flashtx', label: '1. Multi-Sig Flash Transactions' },
              { id: 'flashloan', label: '2. Atomic Flash Loans (0.09%)' },
              { id: 'collateral', label: '3. Collateral CDP & Fixed Loans' },
              { id: 'insurance', label: '4. Insurance Pool (InsurancePool.sol)' },
              { id: 'governance', label: '5. DAO Governance (Governance.sol)' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold border transition-all ${
                activeTab === t.id
                  ? 'bg-[#141414] text-white border-[#141414] shadow-sm'
                  : 'bg-white text-zinc-600 border-zinc-200 hover:text-[#141414]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* =========================================================
            TAB 1: MULTI-SIG TIME-DELAYED FLASH TRANSACTIONS
           ========================================================= */}
        {activeTab === 'flashtx' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-3xl bg-white border border-zinc-200/80 p-6 sm:p-7 space-y-4 shadow-2xs">
              <h2 className="text-lg font-bold text-[#141414]">
                Create Multi-Sig Flash Transaction
              </h2>
              <p className="text-xs text-zinc-500">
                Calls <code className="bg-zinc-100 px-1.5 py-0.5 rounded">createFlashTransaction()</code> on FTUSDT.sol with programmable execution delay and multi-sig approval threshold.
              </p>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Recipient Address</label>
                  <input
                    type="text"
                    value={txRecipient}
                    onChange={(e) => setTxRecipient(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-mono text-[#141414]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">
                      Amount (FTUSDT)
                    </label>
                    <input
                      type="number"
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-bold text-[#141414]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">
                      Required Approvals
                    </label>
                    <input
                      type="number"
                      value={txApprovals}
                      onChange={(e) => setTxApprovals(e.target.value)}
                      min="1"
                      max="10"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-bold text-[#141414]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">
                      Time Window (mins)
                    </label>
                    <input
                      type="number"
                      value={txWindow}
                      onChange={(e) => setTxWindow(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-[#141414]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">
                      Min Execution Delay (mins)
                    </label>
                    <input
                      type="number"
                      value={txDelay}
                      onChange={(e) => setTxDelay(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-[#141414]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    Purpose (bytes32 UTF-8)
                  </label>
                  <input
                    type="text"
                    value={txPurpose}
                    onChange={(e) => setTxPurpose(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-[#141414]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  createFlashTx(
                    txRecipient,
                    parseFloat(txAmount) || 1000,
                    parseInt(txWindow) || 60,
                    parseInt(txDelay) || 1,
                    parseInt(txApprovals) || 1,
                    txPurpose
                  )
                }
                className="w-full py-3.5 rounded-2xl bg-[#141414] hover:bg-zinc-800 text-white text-xs font-semibold transition-all"
              >
                Create Flash Transaction (0.1% Fee)
              </button>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-lg font-bold text-[#141414] px-1">
                Active & Historical Flash Transactions
              </h2>
              {flashTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono text-zinc-400">
                        TxID: {tx.id.slice(0, 18)}...
                      </span>
                      <p className="text-sm font-bold text-[#141414] mt-0.5">{tx.purpose}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        tx.executed
                          ? 'bg-emerald-100 text-emerald-800'
                          : tx.cancelled
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {tx.executed ? 'Executed' : tx.cancelled ? 'Cancelled' : 'Pending Multi-Sig'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-zinc-100">
                    <div>
                      <p className="text-zinc-400">Amount</p>
                      <p className="font-bold text-[#141414] mt-0.5">
                        {Number(tx.amount).toLocaleString()} FTUSDT
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Fee (0.1%)</p>
                      <p className="font-semibold text-[#141414] mt-0.5">{tx.fee} FTUSDT</p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Multi-Sig Approvals</p>
                      <p className="font-bold text-purple-600 mt-0.5">
                        {tx.currentApprovals} / {tx.requiredApprovals} Signed
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Recipient</p>
                      <p className="font-mono font-semibold text-[#141414] mt-0.5">
                        {tx.recipient.slice(0, 8)}...{tx.recipient.slice(-4)}
                      </p>
                    </div>
                  </div>

                  {!tx.executed && !tx.cancelled && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => approveFlashTx(tx.id)}
                        className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold"
                      >
                        + Sign Approval
                      </button>
                      <button
                        type="button"
                        onClick={() => executeFlashTx(tx.id, false)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        Execute Transaction
                      </button>
                      <button
                        type="button"
                        onClick={() => executeFlashTx(tx.id, true)}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold"
                      >
                        Emergency Execute (0.5%)
                      </button>
                      <button
                        type="button"
                        onClick={() => cancelFlashTx(tx.id)}
                        className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 2: ATOMIC FLASH LOANS (flashLoan() on FTUSDT.sol)
           ========================================================= */}
        {activeTab === 'flashloan' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 rounded-3xl bg-white border border-zinc-200/80 p-7 space-y-5 shadow-2xs">
              <h2 className="text-lg font-bold text-[#141414]">
                Execute Atomic Flash Loan (IFlashLoanReceiver)
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Borrows up to <code className="bg-zinc-100 px-1 py-0.5 rounded">totalSupply</code> in a single atomic transaction via <code className="bg-zinc-100 px-1 py-0.5 rounded">flashLoan(receiver, amount, params)</code>. Verifies <code className="bg-zinc-100 px-1 py-0.5 rounded">_getStateHash() == hashBefore</code> and burns principal + 0.09% fee in the same block.
              </p>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    Receiver Contract Address (Must implement IFlashLoanReceiver)
                  </label>
                  <input
                    type="text"
                    value={flReceiver}
                    onChange={(e) => setFlReceiver(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-mono text-[#141414]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    Flash Loan Principal (FTUSDT)
                  </label>
                  <input
                    type="number"
                    value={flAmount}
                    onChange={(e) => setFlAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-base font-bold text-[#141414]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    Execution Strategy Payload (bytes calldata params)
                  </label>
                  <input
                    type="text"
                    value={flStrategy}
                    onChange={(e) => setFlStrategy(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-[#141414]"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Flash Loan Fee (0.09%):</span>
                    <span className="font-bold text-[#141414]">
                      {(((parseFloat(flAmount) || 0) * 9) / 10000).toFixed(2)} FTUSDT
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Total Required Repayment in Block:</span>
                    <span className="font-bold text-emerald-600">
                      {(
                        (parseFloat(flAmount) || 0) *
                        1.0009
                      ).toLocaleString(undefined, { maximumFractionDigits: 2 })}{' '}
                      FTUSDT
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    executeAtomicFlashLoan(flReceiver, parseFloat(flAmount) || 100000, flStrategy)
                  }
                  className="w-full py-4 rounded-2xl bg-[#141414] hover:bg-zinc-800 text-white font-semibold text-sm transition-all"
                >
                  Execute Atomic Flash Loan
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-3xl bg-white border border-zinc-200/80 p-7 space-y-5 shadow-2xs">
              <h2 className="text-lg font-bold text-[#141414]">
                Circuit Breaker & Security Telemetry
              </h2>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <p className="text-zinc-500">Hourly Volume Limit</p>
                  <p className="text-lg font-bold text-[#141414] mt-1">1,000,000 FTUSDT</p>
                  <p className="text-emerald-600 mt-0.5">Current: 142,000 FTUSDT (Normal)</p>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <p className="text-zinc-500">Price Deviation Guard</p>
                  <p className="text-lg font-bold text-[#141414] mt-1">20% Max Delta</p>
                  <p className="text-emerald-600 mt-0.5">MultiOracle Delta: 0.02%</p>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <p className="text-zinc-500">Reentrancy & EOA Guard</p>
                  <p className="text-lg font-bold text-[#141414] mt-1">Active</p>
                  <p className="text-zinc-500 mt-0.5">nonReentrant + validateReceiver</p>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <p className="text-zinc-500">Emergency Mode</p>
                  <p className="text-lg font-bold text-emerald-600 mt-1">Disabled (Operational)</p>
                  <p className="text-zinc-500 mt-0.5">CheckPeg: $0.9998 ✓</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 3: COLLATERAL MANAGER & FIXED-TERM LOANS
           ========================================================= */}
        {activeTab === 'collateral' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Mint/Burn with Collateral */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-zinc-200/80 p-7 space-y-6 shadow-2xs">
              <div>
                <h2 className="text-lg font-bold text-[#141414]">
                  Collateral Position (CollateralManager.sol)
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Minimum Collateral Ratio: 150% • Liquidation Threshold: 120% • Stability Fee: 0.5% APR
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <p className="text-zinc-400">Locked Collateral</p>
                  <p className="text-base font-bold text-[#141414] mt-1">
                    ${collateralPosition.collateralUsdValue.toLocaleString()}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <p className="text-zinc-400">Minted Debt</p>
                  <p className="text-base font-bold text-[#141414] mt-1">
                    {collateralPosition.mintedDebtFtusdt.toLocaleString()} FTUSDT
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <p className="text-zinc-400">Health Ratio</p>
                  <p className="text-base font-bold text-emerald-600 mt-1">
                    {collateralPosition.collateralRatioPct}%
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-zinc-100 text-xs">
                <p className="font-bold text-[#141414]">1. Deposit Collateral & Mint FTUSDT</p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    value={colDepositAmt}
                    onChange={(e) => setColDepositAmt(e.target.value)}
                    placeholder="Collateral ($)"
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-300 font-semibold"
                  />
                  <input
                    type="number"
                    value={colMintAmt}
                    onChange={(e) => setColMintAmt(e.target.value)}
                    placeholder="Mint FTUSDT"
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-300 font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    lockCollateralAndMint(
                      parseFloat(colDepositAmt) || 1500,
                      parseFloat(colMintAmt) || 1000
                    )
                  }
                  className="w-full py-3 rounded-xl bg-[#141414] hover:bg-zinc-800 text-white font-semibold"
                >
                  Call mintWithCollateral()
                </button>
              </div>

              <div className="space-y-3 pt-3 border-t border-zinc-100 text-xs">
                <p className="font-bold text-[#141414]">2. Burn FTUSDT & Withdraw Collateral</p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    value={burnAmt}
                    onChange={(e) => setBurnAmt(e.target.value)}
                    placeholder="Burn FTUSDT"
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-300 font-semibold"
                  />
                  <input
                    type="number"
                    value={withdrawAmt}
                    onChange={(e) => setWithdrawAmt(e.target.value)}
                    placeholder="Withdraw Collateral"
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-300 font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    burnAndWithdrawCollateral(
                      parseFloat(burnAmt) || 500,
                      parseFloat(withdrawAmt) || 750
                    )
                  }
                  className="w-full py-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-[#141414] font-semibold"
                >
                  Call burnAndWithdraw()
                </button>
              </div>
            </div>

            {/* Right: Fixed-Term Loans */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-zinc-200/80 p-7 space-y-5 shadow-2xs">
              <h2 className="text-lg font-bold text-[#141414]">
                Fixed-Term Collateralized Loans (createLoan)
              </h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    Principal (FTUSDT)
                  </label>
                  <input
                    type="number"
                    value={loanPrincipal}
                    onChange={(e) => setLoanPrincipal(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    Term Duration (Days: 1–365)
                  </label>
                  <input
                    type="number"
                    value={loanTermDays}
                    onChange={(e) => setLoanTermDays(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-bold"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  createFixedLoan(parseFloat(loanPrincipal) || 10000, parseInt(loanTermDays) || 90)
                }
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold"
              >
                Create Fixed-Term Loan
              </button>

              <div className="space-y-3 pt-3 border-t border-zinc-100">
                <p className="text-xs font-bold text-[#141414]">Your Active Loans</p>
                {loans.map((l) => (
                  <div
                    key={l.id}
                    className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#141414]">
                        Loan #{l.id} • {l.principal.toLocaleString()} FTUSDT ({l.status})
                      </p>
                      <p className="text-zinc-500 mt-0.5">
                        Rate: {(l.interestRateBps / 100).toFixed(2)}% APR • Repaid:{' '}
                        {l.totalRepaid.toLocaleString()} FTUSDT
                      </p>
                    </div>
                    {l.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => repayFixedLoan(l.id, 5000)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#141414] text-white font-semibold"
                      >
                        Repay 5,000
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 4: ON-CHAIN INSURANCE POOL (InsurancePool.sol)
           ========================================================= */}
        {activeTab === 'insurance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-3xl bg-white border border-zinc-200/80 p-7 space-y-5 shadow-2xs">
              <h2 className="text-lg font-bold text-[#141414]">
                On-Chain Insurance Pool ({CONTRACT_ADDRESSES.INSURANCE_POOL.slice(0, 10)}...)
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Protects USD0 & FTUSDT holders against smart contract, bridge, or oracle anomalies. Max claim: 100,000 FTUSDT • Review period: 3 days • Policy premium: 0.1%.
              </p>

              <div className="space-y-3 text-xs">
                <p className="font-bold text-[#141414]">Pay Policy Coverage Premium (0.1%)</p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={coverageAmt}
                    onChange={(e) => setCoverageAmt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => payInsurancePremium(parseFloat(coverageAmt) || 10000)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold shrink-0"
                  >
                    Pay Premium
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-zinc-100 text-xs">
                <p className="font-bold text-[#141414]">Submit Insurance Claim (submitClaim)</p>
                <input
                  type="number"
                  value={claimAmt}
                  onChange={(e) => setClaimAmt(e.target.value)}
                  placeholder="Claim Amount (Max 100,000 FTUSDT)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-bold"
                />
                <input
                  type="text"
                  value={claimReason}
                  onChange={(e) => setClaimReason(e.target.value)}
                  placeholder="Claim reason & tx evidence"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300"
                />
                <button
                  type="button"
                  onClick={() =>
                    submitInsuranceClaim(parseFloat(claimAmt) || 5000, claimReason)
                  }
                  className="w-full py-3.5 rounded-xl bg-[#141414] text-white font-semibold"
                >
                  Submit Claim to InsurancePool.sol
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-lg font-bold text-[#141414] px-1">Insurance Pool Claims Ledger</h2>
              {insuranceClaims.map((c) => (
                <div
                  key={c.id}
                  className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-[#141414]">
                      Claim #{c.id} • {c.amount.toLocaleString()} FTUSDT
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">{c.reason}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      c.status === 'PAID'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 5: DAO GOVERNANCE (Governance.sol)
           ========================================================= */}
        {activeTab === 'governance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-3xl bg-white border border-zinc-200/80 p-7 space-y-4 shadow-2xs">
              <h2 className="text-lg font-bold text-[#141414]">
                Create Governance Proposal (Governance.sol)
              </h2>
              <p className="text-xs text-zinc-500">
                Requires ≥100 USUALx voting power. Voting period: 3 days • Execution delay: 2 days.
              </p>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Proposal Type</label>
                  <select
                    value={propType}
                    onChange={(e) => setPropType(e.target.value as ProposalTypeOption)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-semibold bg-white"
                  >
                    <option value="PARAMETER_CHANGE">PARAMETER_CHANGE</option>
                    <option value="ORACLE_CHANGE">ORACLE_CHANGE</option>
                    <option value="PROTOCOL_UPGRADE">PROTOCOL_UPGRADE</option>
                    <option value="EMERGENCY_ACTION">EMERGENCY_ACTION</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    Target Parameter ID
                  </label>
                  <input
                    type="text"
                    value={propParam}
                    onChange={(e) => setPropParam(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">New Value</label>
                  <input
                    type="text"
                    value={propValue}
                    onChange={(e) => setPropValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Rationale</label>
                  <textarea
                    rows={3}
                    value={propDesc}
                    onChange={(e) => setPropDesc(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-300"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    createGovernanceProposal(propType, propParam, propValue, propDesc)
                  }
                  className="w-full py-3.5 rounded-xl bg-[#141414] hover:bg-zinc-800 text-white font-semibold"
                >
                  Submit Proposal On-Chain
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-lg font-bold text-[#141414] px-1">Active & Executed Proposals</h2>
              {proposals.map((p) => {
                const totalVotes = p.votesFor + p.votesAgainst;
                const forPct = totalVotes > 0 ? Math.round((p.votesFor * 100) / totalVotes) : 100;
                return (
                  <div
                    key={p.id}
                    className="rounded-3xl bg-white border border-zinc-200/80 p-6 shadow-2xs space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold">
                        {p.proposalType}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          p.executed ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {p.executed ? '✓ Executed' : '● Voting Open'}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#141414]">
                        {p.description}
                      </h3>
                      <p className="text-xs font-mono text-zinc-500 mt-1">
                        Parameter: {p.parameterName} → {p.newValue}
                      </p>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="text-emerald-600">
                          For: {p.votesFor.toLocaleString()} USUALx ({forPct}%)
                        </span>
                        <span className="text-red-500">
                          Against: {p.votesAgainst.toLocaleString()} USUALx ({100 - forPct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${forPct}%` }}
                        />
                      </div>
                    </div>

                    {!p.executed && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => voteOnProposal(p.id, true)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Vote FOR
                        </button>
                        <button
                          type="button"
                          onClick={() => voteOnProposal(p.id, false)}
                          className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold"
                        >
                          Vote AGAINST
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function FlashPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading Flash Contracts...</div>}>
      <FlashContent />
    </Suspense>
  );
}
