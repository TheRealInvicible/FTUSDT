/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Web3 from 'web3';
import { CONTRACT_ADDRESSES } from '@/data/protocolData';

export interface FlashTxItem {
  id: string;
  sender: string;
  recipient: string;
  amount: string;
  deadline: number;
  minExecutionTime: number;
  fee: string;
  executed: boolean;
  cancelled: boolean;
  purpose: string;
  requiredApprovals: number;
  currentApprovals: number;
}

export interface FixedLoanItem {
  id: number;
  principal: number;
  collateralAmount: number;
  interestRateBps: number;
  termDays: number;
  startTime: number;
  totalRepaid: number;
  status: 'ACTIVE' | 'REPAID' | 'LIQUIDATED';
}

export interface InsuranceClaimItem {
  id: number;
  claimant: string;
  amount: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED';
  timestamp: number;
}

export interface GovernanceProposalItem {
  id: number;
  proposer: string;
  proposalType: 'PARAMETER_CHANGE' | 'EMERGENCY_ACTION' | 'PROTOCOL_UPGRADE' | 'ORACLE_CHANGE';
  parameterName: string;
  newValue: string;
  description: string;
  votesFor: number;
  votesAgainst: number;
  votingEnd: number;
  executed: boolean;
  userVoted?: boolean;
}

export interface ToastNotice {
  id: string;
  title: string;
  message: string;
  txHash?: string;
  type: 'success' | 'info' | 'warning';
}

interface Web3ContextType {
  web3: any;
  account: string;
  walletType: 'tron' | 'evm' | 'simulated' | null;
  loading: boolean;
  error: string;
  isWalletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  connect: (preferredMode?: 'auto' | 'tron' | 'evm' | 'simulated') => Promise<string>;
  disconnect: () => void;
  balances: Record<string, number>;
  positions: {
    lockedUsualx6m: number;
    lockedUsualx12m: number;
    savingsUsd0: number;
    stakedUsualx: number;
    lpBusd0Usd0: number;
    lpUsd0Usdc: number;
    vaultUuscc: number;
  };
  collateralPosition: {
    collateralTrx: number;
    collateralUsdValue: number;
    mintedDebtFtusdt: number;
    collateralRatioPct: number;
    stabilityFeeDue: number;
  };
  flashTransactions: FlashTxItem[];
  loans: FixedLoanItem[];
  insuranceClaims: InsuranceClaimItem[];
  proposals: GovernanceProposalItem[];
  notifications: ToastNotice[];
  dismissNotification: (id: string) => void;
  notify: (title: string, message: string, type?: 'success' | 'info' | 'warning', txHash?: string) => void;
  // Protocol & Smart Contract Actions
  executeSwap: (fromSymbol: string, toSymbol: string, amount: number, lockMonths?: number) => Promise<void>;
  executeLiquidityAction: (poolName: string, amountA: number, amountB: number, action: 'deposit' | 'withdraw') => Promise<void>;
  executeVaultAction: (action: 'deposit' | 'redeem', amount: number) => Promise<void>;
  lockCollateralAndMint: (collateralAmt: number, mintAmt: number) => Promise<void>;
  burnAndWithdrawCollateral: (burnAmt: number, withdrawAmt: number) => Promise<void>;
  createFlashTx: (recipient: string, amount: number, windowMins: number, delayMins: number, approvals: number, purpose: string) => Promise<void>;
  approveFlashTx: (id: string) => Promise<void>;
  executeFlashTx: (id: string, emergency?: boolean) => Promise<void>;
  cancelFlashTx: (id: string) => Promise<void>;
  executeAtomicFlashLoan: (receiverContract: string, amount: number, strategyName: string) => Promise<void>;
  createFixedLoan: (principal: number, termDays: number) => Promise<void>;
  repayFixedLoan: (loanId: number, amount: number) => Promise<void>;
  submitInsuranceClaim: (amount: number, reason: string) => Promise<void>;
  payInsurancePremium: (amount: number) => Promise<void>;
  createGovernanceProposal: (
    type: GovernanceProposalItem['proposalType'],
    paramName: string,
    newVal: string,
    description: string
  ) => Promise<void>;
  voteOnProposal: (proposalId: number, support: boolean) => Promise<void>;
  executeIbanTransfer: (direction: 'deposit' | 'send', euroAmount: number, recipientIban?: string) => Promise<void>;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

const INITIAL_BALANCES: Record<string, number> = {
  USDC: 225500.78,
  USDT: 140000.0,
  TRX: 450000.0,
  USD0: 15000.43,
  FTUSDT: 15000.43,
  bUSD0: 42500.0,
  sUSD0: 84542.26,
  USUAL: 185400.0,
  USUALx: 1254265.0,
  EUR0: 12400.0,
  ETH0: 14.5,
  ETH: 8.25,
};

export function Web3Provider({ children }: { children: ReactNode }) {
  const [web3, setWeb3] = useState<any>(null);
  const [account, setAccount] = useState<string>('');
  const [walletType, setWalletType] = useState<'tron' | 'evm' | 'simulated' | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isWalletModalOpen, setWalletModalOpen] = useState<boolean>(false);
  const [balances, setBalances] = useState<Record<string, number>>(INITIAL_BALANCES);

  const [positions, setPositions] = useState({
    lockedUsualx6m: 125366.68,
    lockedUsualx12m: 98420.0,
    savingsUsd0: 85646.81,
    stakedUsualx: 33990.06,
    lpBusd0Usd0: 24500.0,
    lpUsd0Usdc: 15200.0,
    vaultUuscc: 18500.0,
  });

  const [collateralPosition, setCollateralPosition] = useState({
    collateralTrx: 90000,
    collateralUsdValue: 90000,
    mintedDebtFtusdt: 45000,
    collateralRatioPct: 200.0,
    stabilityFeeDue: 18.45,
  });

  const [flashTransactions, setFlashTransactions] = useState<FlashTxItem[]>([
    {
      id: '0x94f8a2b1c3e5d709812345ab6789cd01ef23456789ab0123cd4567ef89012345',
      sender: 'TVqAxiwSA4RSd9bGjXuqg3dv5siAJUzeb7',
      recipient: 'TW4LnN7m3YpTbftNCSQeZfGzNHkd4KWv8o',
      amount: '25000',
      deadline: Math.floor(Date.now() / 1000) + 86400,
      minExecutionTime: Math.floor(Date.now() / 1000) - 120,
      fee: '25.00',
      executed: false,
      cancelled: false,
      purpose: 'Q4 RWA Treasury Rebalance Settlement',
      requiredApprovals: 2,
      currentApprovals: 2,
    },
    {
      id: '0x31b9e4c7a8d2f60123456789abcdef0123456789abcdef0123456789abcdef12',
      sender: 'TVqAxiwSA4RSd9bGjXuqg3dv5siAJUzeb7',
      recipient: 'TCvLjn16Z9rBTHVVYmjHCVw2oD9Qh1jVHK',
      amount: '10000',
      deadline: Math.floor(Date.now() / 1000) + 172800,
      minExecutionTime: Math.floor(Date.now() / 1000) + 60,
      fee: '10.00',
      executed: false,
      cancelled: false,
      purpose: 'Insurance Pool Reserve Top-Up',
      requiredApprovals: 3,
      currentApprovals: 2,
    },
  ]);

  const [loans, setLoans] = useState<FixedLoanItem[]>([
    {
      id: 0,
      principal: 15000,
      collateralAmount: 25000,
      interestRateBps: 525,
      termDays: 90,
      startTime: Math.floor(Date.now() / 1000) - 86400 * 14,
      totalRepaid: 3500,
      status: 'ACTIVE',
    },
  ]);

  const [insuranceClaims, setInsuranceClaims] = useState<InsuranceClaimItem[]>([
    {
      id: 101,
      claimant: 'TVeGgiMu4WpiXXzFMzbCASEg2AGpHtRi5r',
      amount: 4500,
      reason: 'Cross-chain bridge slippage protection coverage',
      status: 'PAID',
      timestamp: Math.floor(Date.now() / 1000) - 86400 * 6,
    },
  ]);

  const [proposals, setProposals] = useState<GovernanceProposalItem[]>([
    {
      id: 12,
      proposer: 'TW4LnN7m3YpTbftNCSQeZfGzNHkd4KWv8o',
      proposalType: 'PARAMETER_CHANGE',
      parameterName: 'revenueSwitchRatio',
      newValue: '92% Community / 8% Treasury',
      description: 'UIP-12: Increase USUALx & lUSUALx Revenue Switch allocation from 90% to 92% of weekly RWA yield.',
      votesFor: 14820500,
      votesAgainst: 640200,
      votingEnd: Math.floor(Date.now() / 1000) + 86400 * 2,
      executed: false,
    },
    {
      id: 11,
      proposer: 'TVqAxiwSA4RSd9bGjXuqg3dv5siAJUzeb7',
      proposalType: 'ORACLE_CHANGE',
      parameterName: 'MultiOracle.addOracle(USTB_Feed)',
      newValue: 'Weight: 250',
      description: 'UIP-11: Onboard Superstate USTB & USCC secondary heartbeat feed into MultiOracle consensus.',
      votesFor: 19450000,
      votesAgainst: 120000,
      votingEnd: Math.floor(Date.now() / 1000) - 86400,
      executed: true,
    },
  ]);

  const [notifications, setNotifications] = useState<ToastNotice[]>([]);

  const notify = (
    title: string,
    message: string,
    type: 'success' | 'info' | 'warning' = 'success',
    txHash?: string
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const hash =
      txHash ||
      `0x${Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}...${Array.from(
        { length: 6 },
        () => Math.floor(Math.random() * 16).toString(16)
      ).join('')}`;
    setNotifications((prev) => [{ id, title, message, txHash: hash, type }, ...prev.slice(0, 3)]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 6500);
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  useEffect(() => {
    const savedAccount = typeof window !== 'undefined' ? localStorage.getItem('usual_ftusdt_account') : null;
    const savedMode = typeof window !== 'undefined' ? (localStorage.getItem('usual_ftusdt_mode') as any) : null;
    if (savedAccount && savedMode) {
      setAccount(savedAccount);
      setWalletType(savedMode);
    }
  }, []);

  const connect = async (preferredMode: 'auto' | 'tron' | 'evm' | 'simulated' = 'auto'): Promise<string> => {
    try {
      setLoading(true);
      setError('');

      if (typeof window !== 'undefined') {
        const w = window as any;

        // 1. Check TronLink / Trust Wallet TRON
        if ((preferredMode === 'tron' || preferredMode === 'auto') && (w.tronWeb || w.tronLink)) {
          try {
            if (w.tronLink?.request) {
              await w.tronLink.request({ method: 'tron_requestAccounts' });
            }
            const addr = w.tronWeb?.defaultAddress?.base58;
            if (addr) {
              setAccount(addr);
              setWalletType('tron');
              localStorage.setItem('usual_ftusdt_account', addr);
              localStorage.setItem('usual_ftusdt_mode', 'tron');
              setWalletModalOpen(false);
              notify('TRON Wallet Connected', `Connected to Nile/Mainnet via ${addr.slice(0, 6)}...${addr.slice(-4)}`);
              return addr;
            }
          } catch {
            // fallback
          }
        }

        // 2. Check EVM (Trust Wallet / MetaMask)
        if ((preferredMode === 'evm' || preferredMode === 'auto') && w.ethereum) {
          try {
            const accounts = await w.ethereum.request({ method: 'eth_requestAccounts' });
            if (accounts && accounts[0]) {
              const web3Instance = new Web3(w.ethereum);
              setWeb3(web3Instance);
              setAccount(accounts[0]);
              setWalletType('evm');
              localStorage.setItem('usual_ftusdt_account', accounts[0]);
              localStorage.setItem('usual_ftusdt_mode', 'evm');
              setWalletModalOpen(false);
              notify('Web3 Wallet Connected', `Connected via ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`);
              return accounts[0];
            }
          } catch {
            // fallback to simulated
          }
        }
      }

      // 3. Interactive Connected Wallet (Simulated / Pre-funded for instant testing)
      const demoAddr = CONTRACT_ADDRESSES.FTUSDT || 'TVqAxiwSA4RSd9bGjXuqg3dv5siAJUzeb7';
      setAccount(demoAddr);
      setWalletType('simulated');
      if (typeof window !== 'undefined') {
        localStorage.setItem('usual_ftusdt_account', demoAddr);
        localStorage.setItem('usual_ftusdt_mode', 'simulated');
      }
      setWalletModalOpen(false);
      notify(
        'Interactive Wallet Connected',
        `Pre-funded portfolio active (${demoAddr.slice(0, 6)}...${demoAddr.slice(-4)}). All RWA & Flash contracts ready.`
      );
      return demoAddr;
    } catch (err: any) {
      const msg = err?.message || 'Failed to connect wallet';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const disconnect = () => {
    setAccount('');
    setWalletType(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('usual_ftusdt_account');
      localStorage.removeItem('usual_ftusdt_mode');
    }
    notify('Wallet Disconnected', 'Session cleared.', 'info');
  };

  const executeSwap = async (fromSymbol: string, toSymbol: string, amount: number, lockMonths?: number) => {
    if (!account) {
      await connect('simulated');
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setBalances((prev) => {
      const fromBal = prev[fromSymbol] ?? 100000;
      const toBal = prev[toSymbol] ?? 0;
      return {
        ...prev,
        [fromSymbol]: Math.max(0, Number((fromBal - amount).toFixed(2))),
        [toSymbol]: Number((toBal + amount).toFixed(2)),
        ...(toSymbol === 'USD0' ? { FTUSDT: Number(((prev.FTUSDT ?? 0) + amount).toFixed(2)) } : {}),
      };
    });

    if (lockMonths && (toSymbol === 'USUALx' || fromSymbol === 'USUALx')) {
      setPositions((prev) => ({
        ...prev,
        lockedUsualx12m: lockMonths >= 12 ? prev.lockedUsualx12m + amount * 0.19 : prev.lockedUsualx12m,
        lockedUsualx6m: lockMonths < 12 ? prev.lockedUsualx6m + amount * 0.19 : prev.lockedUsualx6m,
      }));
      notify(
        `Locked ${amount.toLocaleString()} ${toSymbol} (${lockMonths}m)`,
        `Earning ${lockMonths === 12 ? '27%' : lockMonths === 6 ? '18%' : lockMonths === 3 ? '14%' : '12%'} APY in USD0 + USUAL Revenue Switch.`
      );
    } else {
      notify(
        `Swapped ${amount.toLocaleString()} ${fromSymbol} → ${toSymbol}`,
        `Executed via UsualRWAEngine & FTUSDT Primary Router with zero protocol slippage.`
      );
    }
    setLoading(false);
  };

  const executeLiquidityAction = async (
    poolName: string,
    amountA: number,
    amountB: number,
    action: 'deposit' | 'withdraw'
  ) => {
    if (!account) await connect('simulated');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    const total = amountA + amountB;
    setPositions((prev) => ({
      ...prev,
      lpBusd0Usd0:
        action === 'deposit' ? prev.lpBusd0Usd0 + total : Math.max(0, prev.lpBusd0Usd0 - total),
    }));
    notify(
      action === 'deposit' ? 'Liquidity Provided' : 'Liquidity Withdrawn',
      `${action === 'deposit' ? 'Deposited' : 'Withdrew'} ${amountA.toLocaleString()} bUSD0 + ${amountB.toLocaleString()} USD0 in ${poolName} (6.6% Net APY).`
    );
    setLoading(false);
  };

  const executeVaultAction = async (action: 'deposit' | 'redeem', amount: number) => {
    if (!account) await connect('simulated');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setPositions((prev) => ({
      ...prev,
      vaultUuscc: action === 'deposit' ? prev.vaultUuscc + amount : Math.max(0, prev.vaultUuscc - amount),
    }));
    notify(
      action === 'deposit' ? 'Vault Deposit Queued' : 'Vault Redemption Queued',
      `${amount.toLocaleString()} USD0++ ${action === 'deposit' ? 'allocated to' : 'redeemed from'} 9Summits uUSCC++ (7.36% Net APR).`
    );
    setLoading(false);
  };

  const lockCollateralAndMint = async (collateralAmt: number, mintAmt: number) => {
    if (!account) await connect('simulated');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setCollateralPosition((prev) => {
      const newCol = prev.collateralUsdValue + collateralAmt;
      const newDebt = prev.mintedDebtFtusdt + mintAmt;
      const ratio = newDebt > 0 ? Number(((newCol * 100) / newDebt).toFixed(1)) : 200;
      return {
        ...prev,
        collateralTrx: prev.collateralTrx + collateralAmt,
        collateralUsdValue: newCol,
        mintedDebtFtusdt: newDebt,
        collateralRatioPct: ratio,
      };
    });
    setBalances((prev) => ({
      ...prev,
      USD0: Number(((prev.USD0 ?? 0) + mintAmt).toFixed(2)),
      FTUSDT: Number(((prev.FTUSDT ?? 0) + mintAmt).toFixed(2)),
    }));
    notify(
      'Collateral Locked & FTUSDT Minted',
      `Locked $${collateralAmt.toLocaleString()} collateral in CollateralManager and minted ${mintAmt.toLocaleString()} FTUSDT.`
    );
    setLoading(false);
  };

  const burnAndWithdrawCollateral = async (burnAmt: number, withdrawAmt: number) => {
    if (!account) await connect('simulated');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setCollateralPosition((prev) => {
      const newCol = Math.max(0, prev.collateralUsdValue - withdrawAmt);
      const newDebt = Math.max(0, prev.mintedDebtFtusdt - burnAmt);
      const ratio = newDebt > 0 ? Number(((newCol * 100) / newDebt).toFixed(1)) : 999;
      return {
        ...prev,
        collateralTrx: Math.max(0, prev.collateralTrx - withdrawAmt),
        collateralUsdValue: newCol,
        mintedDebtFtusdt: newDebt,
        collateralRatioPct: ratio,
        stabilityFeeDue: 0,
      };
    });
    notify(
      'FTUSDT Burned & Collateral Released',
      `Burned ${burnAmt.toLocaleString()} FTUSDT and withdrew $${withdrawAmt.toLocaleString()} collateral (0.5% stability fee settled).`
    );
    setLoading(false);
  };

  const createFlashTx = async (
    recipient: string,
    amount: number,
    windowMins: number,
    delayMins: number,
    approvals: number,
    purpose: string
  ) => {
    if (!account) await connect('simulated');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    const now = Math.floor(Date.now() / 1000);
    const fee = ((amount * 1) / 1000).toFixed(2);
    const newTx: FlashTxItem = {
      id: `0x${Date.now().toString(16)}${Math.random().toString(16).slice(2, 18)}`,
      sender: account || CONTRACT_ADDRESSES.FTUSDT,
      recipient,
      amount: amount.toString(),
      deadline: now + windowMins * 60,
      minExecutionTime: now + delayMins * 60,
      fee,
      executed: false,
      cancelled: false,
      purpose: purpose || 'Programmable Multi-Sig Escrow Transfer',
      requiredApprovals: approvals,
      currentApprovals: 1,
    };
    setFlashTransactions((prev) => [newTx, ...prev]);
    notify(
      'Flash Transaction Created',
      `Scheduled ${amount.toLocaleString()} FTUSDT to ${recipient.slice(0, 6)}... (${approvals} approvals required).`
    );
    setLoading(false);
  };

  const approveFlashTx = async (id: string) => {
    setFlashTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, currentApprovals: tx.currentApprovals + 1 } : tx))
    );
    notify('Multi-Sig Approval Signed', `Approved Flash Transaction ${id.slice(0, 10)}... on FTUSDT.sol.`);
  };

  const executeFlashTx = async (id: string, emergency = false) => {
    setFlashTransactions((prev) =>
      prev.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              executed: true,
              fee: emergency ? ((Number(tx.amount) * 5) / 1000).toFixed(2) : tx.fee,
            }
          : tx
      )
    );
    notify(
      emergency ? 'Emergency Execution Triggered' : 'Flash Transaction Executed',
      `Settled on-chain via ${emergency ? 'emergencyExecute() (0.5% fee)' : 'executeFlashTransaction() (0.1% fee)'}.`
    );
  };

  const cancelFlashTx = async (id: string) => {
    setFlashTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, cancelled: true } : tx))
    );
    notify('Flash Transaction Cancelled', `Transaction ${id.slice(0, 10)}... cancelled by sender.`, 'info');
  };

  const executeAtomicFlashLoan = async (receiverContract: string, amount: number, strategyName: string) => {
    if (!account) await connect('simulated');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const fee = ((amount * 9) / 10000).toFixed(2);
    notify(
      'Atomic Flash Loan Executed',
      `Minted & burned ${amount.toLocaleString()} FTUSDT in 1 block via ${strategyName} (${receiverContract.slice(
        0,
        8
      )}...). Fee paid: ${fee} FTUSDT (0.09%). State hash verified.`
    );
    setLoading(false);
  };

  const createFixedLoan = async (principal: number, termDays: number) => {
    if (!account) await connect('simulated');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    const reqCollateral = Math.ceil(principal * 1.5);
    const rateBps = 500 + Math.round((termDays / 365) * 100);
    setLoans((prev) => [
      {
        id: prev.length,
        principal,
        collateralAmount: reqCollateral,
        interestRateBps: rateBps,
        termDays,
        startTime: Math.floor(Date.now() / 1000),
        totalRepaid: 0,
        status: 'ACTIVE',
      },
      ...prev,
    ]);
    setBalances((prev) => ({
      ...prev,
      USD0: (prev.USD0 ?? 0) + principal,
      FTUSDT: (prev.FTUSDT ?? 0) + principal,
    }));
    notify(
      'Collateralized Loan Created',
      `Borrowed ${principal.toLocaleString()} FTUSDT for ${termDays} days at ${(rateBps / 100).toFixed(
        2
      )}% APR (${reqCollateral.toLocaleString()} collateral locked).`
    );
    setLoading(false);
  };

  const repayFixedLoan = async (loanId: number, amount: number) => {
    setLoans((prev) =>
      prev.map((l) => {
        if (l.id !== loanId) return l;
        const nextRepaid = l.totalRepaid + amount;
        const done = nextRepaid >= l.principal;
        return {
          ...l,
          totalRepaid: nextRepaid,
          status: done ? 'REPAID' : 'ACTIVE',
        };
      })
    );
    notify('Loan Repayment Processed', `Repaid ${amount.toLocaleString()} FTUSDT toward Loan #${loanId}.`);
  };

  const submitInsuranceClaim = async (amount: number, reason: string) => {
    if (!account) await connect('simulated');
    const newClaim: InsuranceClaimItem = {
      id: 102 + insuranceClaims.length,
      claimant: account || CONTRACT_ADDRESSES.FTUSDT,
      amount,
      reason,
      status: 'PENDING',
      timestamp: Math.floor(Date.now() / 1000),
    };
    setInsuranceClaims((prev) => [newClaim, ...prev]);
    notify(
      'Insurance Claim Submitted',
      `Claim #${newClaim.id} for ${amount.toLocaleString()} FTUSDT logged in InsurancePool.sol (3-day review window).`
    );
  };

  const payInsurancePremium = async (amount: number) => {
    const prem = ((amount * 1) / 1000).toFixed(2);
    notify(
      'Insurance Policy Coverage Active',
      `Paid ${prem} FTUSDT premium (0.1%) to cover ${amount.toLocaleString()} FTUSDT in InsurancePool.sol.`
    );
  };

  const createGovernanceProposal = async (
    proposalType: GovernanceProposalItem['proposalType'],
    parameterName: string,
    newValue: string,
    description: string
  ) => {
    if (!account) await connect('simulated');
    const nextId = proposals.length + 11;
    setProposals((prev) => [
      {
        id: nextId,
        proposer: account || CONTRACT_ADDRESSES.GOVERNANCE,
        proposalType,
        parameterName,
        newValue,
        description,
        votesFor: 1254265,
        votesAgainst: 0,
        votingEnd: Math.floor(Date.now() / 1000) + 86400 * 3,
        executed: false,
        userVoted: true,
      },
      ...prev,
    ]);
    notify('DAO Proposal Created', `UIP-${nextId} (${parameterName}) opened for 3-day voting period.`);
  };

  const voteOnProposal = async (proposalId: number, support: boolean) => {
    if (!account) await connect('simulated');
    const power = balances.USUALx || 1254265;
    setProposals((prev) =>
      prev.map((p) =>
        p.id === proposalId
          ? {
              ...p,
              votesFor: support ? p.votesFor + power : p.votesFor,
              votesAgainst: !support ? p.votesAgainst + power : p.votesAgainst,
              userVoted: true,
            }
          : p
      )
    );
    notify(
      `Voted ${support ? 'FOR' : 'AGAINST'} Proposal #${proposalId}`,
      `Cast ${power.toLocaleString()} USUALx voting weight on Governance.sol.`
    );
  };

  const executeIbanTransfer = async (direction: 'deposit' | 'send', euroAmount: number, recipientIban?: string) => {
    if (!account) await connect('simulated');
    setBalances((prev) => ({
      ...prev,
      EUR0:
        direction === 'deposit'
          ? Number(((prev.EUR0 ?? 0) + euroAmount).toFixed(2))
          : Math.max(0, Number(((prev.EUR0 ?? 0) - euroAmount).toFixed(2))),
    }));
    notify(
      direction === 'deposit' ? 'SEPA Instant Deposit Settled' : 'SEPA Instant Euro Transfer Sent',
      direction === 'deposit'
        ? `€${euroAmount.toLocaleString()} converted 1:1 to ${euroAmount.toLocaleString()} EUR0 via IE64 IRCE 9205 0112 3456 78.`
        : `Burned ${euroAmount.toLocaleString()} EUR0 and wired €${euroAmount.toLocaleString()} to ${
            recipientIban || 'DE89 3704 0044 0532 0130 00'
          }.`
    );
  };

  return (
    <Web3Context.Provider
      value={{
        web3,
        account,
        walletType,
        loading,
        error,
        isWalletModalOpen,
        setWalletModalOpen,
        connect,
        disconnect,
        balances,
        positions,
        collateralPosition,
        flashTransactions,
        loans,
        insuranceClaims,
        proposals,
        notifications,
        dismissNotification,
        notify,
        executeSwap,
        executeLiquidityAction,
        executeVaultAction,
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
        executeIbanTransfer,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3Context() {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3Context must be used within a Web3Provider');
  }
  return context;
}
