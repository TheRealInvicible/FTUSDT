import { NextResponse } from 'next/server';
import {
  PROTOCOL_METRICS,
  TOKEN_ASSETS,
  OPPORTUNITIES_LIST,
  TREASURY_BREAKDOWN,
  COLLATERAL_TABLE,
  HYPE_MILESTONES,
  CONTRACT_ADDRESSES,
} from '@/data/protocolData';

export async function GET() {
  return NextResponse.json({
    timestamp: new Date().toISOString(),
    status: 'operational',
    revenueSwitch: {
      active: true,
      communitySharePct: 90,
      redistributedUsd: PROTOCOL_METRICS.redistributed,
      monthlyProjectionUsd: 1850000,
    },
    metrics: PROTOCOL_METRICS,
    contracts: CONTRACT_ADDRESSES,
    tokens: TOKEN_ASSETS,
    opportunities: OPPORTUNITIES_LIST,
    treasury: TREASURY_BREAKDOWN,
    collateral: COLLATERAL_TABLE,
    hypeMilestones: HYPE_MILESTONES,
  });
}

