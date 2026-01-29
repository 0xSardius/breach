// Core types for Breach

export interface Whale {
  address: string;
  username: string;
  totalPnl: number;
  totalVolume: number;
  winRate: number;
  marketsWon: number;
  marketsLost: number;
  rank: number;
  lastUpdated: Date;
}

export interface LeaderboardWhale {
  rank: string;
  proxyWallet: string;
  userName: string;
  vol: number;
  pnl: number;
  profileImage?: string;
}

export interface Trade {
  proxyWallet: string;
  side: "BUY" | "SELL";
  asset: string;
  conditionId: string;
  size: number;
  price: number;
  timestamp: number;
  title: string;
  slug: string;
  outcome: string;
  transactionHash: string;
}

export interface Position {
  asset: string;
  conditionId: string;
  size: number;
  avgPrice: number;
  currentValue: number;
  cashPnl: number;
  percentPnl: number;
  title: string;
  slug: string;
  outcome: string;
}

export interface BreachAlert {
  type: "BREACH";
  whale: {
    address: string;
    username: string;
    winRate: number;
    totalPnl: number;
  };
  trade: {
    market: string;
    marketSlug: string;
    side: "BUY" | "SELL";
    outcome: string;
    usdAmount: number;
    price: number;
    timestamp: Date;
  };
  aiContext?: string | null;
}

export interface OddsShiftAlert {
  type: "ODDS_SHIFT";
  market: string;
  marketSlug: string;
  previousOdds: number;
  currentOdds: number;
  shiftPercent: number;
  timeframeMinutes: number;
  volume24h: number;
  possibleCause?: "WHALE_ACTIVITY" | "HIGH_VOLUME" | "NEWS" | "UNKNOWN";
}

export interface PodAlert {
  type: "POD";
  market: string;
  marketSlug: string;
  outcome: string;
  whales: Array<{
    address: string;
    username: string;
    amount: number;
    timestamp: Date;
  }>;
  totalAmount: number;
  whaleCount: number;
  timeframeHours: number;
}

export interface ArbAlert {
  type: "ARB_OPPORTUNITY";
  description: string;
  marketA: { slug: string; outcome: string; price: number };
  marketB: { slug: string; outcome: string; price: number };
  impliedProbabilityGap: number;
  potentialReturnPercent: number;
  confidence: "LOW" | "MEDIUM" | "HIGH";
}

export type Alert = BreachAlert | OddsShiftAlert | PodAlert | ArbAlert;

export interface User {
  fid: number;
  username: string;
  notificationToken?: string;
  notificationUrl?: string;
  alertThreshold: number;
  alertsEnabled: {
    breaches: boolean;
    oddsShifts: boolean;
    pods: boolean;
    arb: boolean;
  };
  followedWhales: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Market {
  conditionId: string;
  slug: string;
  question: string;
  outcomePrices: number[];
  volume24hr: number;
  active: boolean;
}
