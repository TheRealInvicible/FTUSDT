'use client';

import React from 'react';
import { useWeb3Context } from '@/context/Web3Context';
import { UsualLogo } from './ProtocolIcons';
import { CONTRACT_ADDRESSES } from '@/data/protocolData';

export default function WalletConnectModal() {
  const {
    account,
    walletType,
    isWalletModalOpen,
    setWalletModalOpen,
    connect,
    disconnect,
    notifications,
    dismissNotification,
    balances,
  } = useWeb3Context();

  return (
    <>
      {/* Global Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4 sm:px-0">
        {notifications.map((n) => (
          <div
            key={n.id}
            className="pointer-events-auto bg-[#141414] text-white border border-zinc-800 rounded-2xl p-4 shadow-2xl flex items-start justify-between gap-3 transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 text-xs font-bold shrink-0 mt-0.5">
                ✓
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{n.title}</p>
                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{n.message}</p>
                {n.txHash && (
                  <p className="text-[11px] font-mono text-purple-400 mt-1.5">
                    Tx: {n.txHash}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => dismissNotification(n.id)}
              className="text-zinc-500 hover:text-white text-sm px-1"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Privy / Usual Style Wallet Modal */}
      {isWalletModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setWalletModalOpen(false)}
        >
          <div
            className="bg-white text-[#141414] rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <UsualLogo className="w-7 h-7" dark />
                <div>
                  <h3 className="text-lg font-semibold text-[#141414] leading-tight">
                    {account ? 'Connected Account' : 'Connect to Usual / FTUSDT'}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Unified RWA Stablecoin & Flash Protocol
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWalletModalOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600 text-sm"
              >
                ✕
              </button>
            </div>

            {account ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#F4F6F6] border border-zinc-200/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
                      Active Wallet ({walletType?.toUpperCase()})
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Connected
                    </span>
                  </div>
                  <p className="font-mono text-sm font-semibold text-[#141414] mt-2 break-all">
                    {account}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/70">
                    <p className="text-xs text-zinc-500">USD0 / FTUSDT</p>
                    <p className="text-sm font-semibold text-[#141414] mt-0.5">
                      ${(balances.USD0 ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/70">
                    <p className="text-xs text-zinc-500">bUSD0 (RWA Bond)</p>
                    <p className="text-sm font-semibold text-emerald-700 mt-0.5">
                      ${(balances.bUSD0 ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/70">
                    <p className="text-xs text-zinc-500">USUALx Staked</p>
                    <p className="text-sm font-semibold text-purple-700 mt-0.5">
                      {(balances.USUALx ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/70">
                    <p className="text-xs text-zinc-500">USDC Balance</p>
                    <p className="text-sm font-semibold text-[#141414] mt-0.5">
                      ${(balances.USDC ?? 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-900 text-zinc-300 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">FTUSDT Contract:</span>
                    <span className="font-mono text-white">{CONTRACT_ADDRESSES.FTUSDT.slice(0, 10)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">CollateralManager:</span>
                    <span className="font-mono text-white">{CONTRACT_ADDRESSES.COLLATERAL_MANAGER.slice(0, 10)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">MultiOracle / Gov:</span>
                    <span className="font-mono text-white">{CONTRACT_ADDRESSES.GOVERNANCE.slice(0, 10)}...</span>
                  </div>
                </div>

                <button
                  onClick={disconnect}
                  className="w-full py-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-sm transition-colors"
                >
                  Disconnect Wallet
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={() => connect('simulated')}
                  className="w-full p-4 rounded-2xl bg-[#141414] hover:bg-zinc-800 text-white text-left transition-all flex items-center justify-between group shadow-md"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Interactive Demo Wallet</span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-purple-500/20 text-purple-300 rounded-full border border-purple-400/30">
                        Instant Test
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Pre-funded with $225k USDC, USD0, bUSD0, USUALx & TRON Nile contracts
                    </p>
                  </div>
                  <span className="text-lg group-hover:translate-x-0.5 transition-transform">→</span>
                </button>

                <button
                  onClick={() => connect('tron')}
                  className="w-full p-4 rounded-2xl bg-[#F4F6F6] hover:bg-zinc-200/70 text-[#141414] text-left transition-all flex items-center justify-between border border-zinc-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EF0027] text-white font-bold flex items-center justify-center text-sm">
                      T
                    </div>
                    <div>
                      <p className="text-sm font-semibold">TronLink / Trust Wallet (TRON)</p>
                      <p className="text-xs text-zinc-500">Connect to Nile Testnet / TRON Mainnet TRC-20</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-zinc-500">TRC-20</span>
                </button>

                <button
                  onClick={() => connect('evm')}
                  className="w-full p-4 rounded-2xl bg-[#F4F6F6] hover:bg-zinc-200/70 text-[#141414] text-left transition-all flex items-center justify-between border border-zinc-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white font-bold flex items-center justify-center text-sm">
                      Ξ
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Trust Wallet / MetaMask / Rabby</p>
                      <p className="text-xs text-zinc-500">Connect via EVM Browser Extension</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-zinc-500">EVM</span>
                </button>

                <p className="text-[11px] text-center text-zinc-400 pt-2">
                  Protected by Privy & audited 20 times by Spearbit, Halborn, Sherlock & CertiK.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

