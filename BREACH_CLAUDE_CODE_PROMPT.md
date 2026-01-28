# Claude Code Development Prompt

## Project: Breach — Polymarket Whale Tracker for Farcaster

Copy and paste this prompt into Claude Code to begin development:

---

## PROMPT START

I want to build a Farcaster miniapp called **"Breach"** — a whale tracker that monitors the top 100 Polymarket wallets by PnL and sends intelligent alerts when whales "breach the surface" with large trades, probability shifts, and arbitrage opportunities. Users can configure alert thresholds and copy trade directly from the app.

**Tagline**: "Surface the smart money"

**Why this matters**: Polymarket has distributed $2.5M+ in builder grants and pays weekly USDC rewards based on volume. This is one of the cleanest monetization opportunities in crypto right now. We're building programmable probability infrastructure, not just a tracker.

### Revenue Streams
1. **Builder Code Revenue**: Per-trade fees from copy trading
2. **Weekly USDC Rewards**: Volume-based payouts from Polymarket
3. **Builder Grant**: $75k-$100k potential grant (apply Week 0)
4. **Data API (v2)**: Sell whale activity feeds to other builders

### Tech Stack
- **Framework**: Next.js 14+ with App Router, TypeScript
- **Database**: Postgres (Railway)
- **Deployment**: Railway
- **Styling**: Tailwind CSS
- **APIs**: Polymarket Data API, CLOB API, Gamma API, Neynar SDK

### Project Structure
```
breach/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Main dashboard - recent breaches
│   │   ├── layout.tsx               # Root layout with providers
│   │   ├── whale/[address]/page.tsx # Whale detail view
│   │   ├── market/[slug]/page.tsx   # Market detail with whale activity
│   │   ├── settings/page.tsx        # User preferences
│   │   ├── api/
│   │   │   ├── webhook/route.ts     # Farcaster webhook handler
│   │   │   ├── whales/route.ts      # Get whale list
│   │   │   ├── breaches/route.ts    # Get recent breaches (large trades)
│   │   │   ├── alerts/route.ts      # Get all alert types
│   │   │   ├── odds/route.ts        # Odds shift detection
│   │   │   └── cron/route.ts        # Polling endpoint
│   │   └── .well-known/
│   │       └── farcaster.json/route.ts
│   ├── lib/
│   │   ├── db.ts                    # Postgres client
│   │   ├── polymarket.ts            # Polymarket API client
│   │   ├── neynar.ts                # Neynar notification client
│   │   ├── alerts.ts                # Alert detection logic
│   │   ├── ai-context.ts            # AI-powered trade analysis
│   │   └── types.ts                 # TypeScript types
│   ├── components/
│   │   ├── WhaleList.tsx
│   │   ├── BreachCard.tsx           # Large trade card
│   │   ├── OddsShiftCard.tsx
│   │   ├── AlertConfig.tsx
│   │   ├── WhaleContext.tsx         # AI-generated context
│   │   └── CopyTradeButton.tsx
│   └── services/
│       ├── breach-detector.ts       # Whale trade detection
│       ├── odds-monitor.ts          # Probability shift detection
│       ├── arb-detector.ts          # Arbitrage opportunities
│       └── notification.ts          # Alert dispatch
├── public/
│   ├── icon.png                     # App icon (whale tail, 1024x1024)
│   ├── splash.png                   # Splash screen (200x200)
│   └── og-image.png                 # Social preview (1200x630)
├── scripts/
│   └── setup-db.sql
├── .env.example
├── package.json
└── README.md
```

---

## Branding

**Name**: Breach
**Tagline**: "Surface the smart money"
**Farcaster**: @breach (or @breachalerts)
**Channel**: /breach
**Domain**: breach.money or getbreach.xyz

**Color Palette** (suggestion):
- Primary: #0f172a (deep ocean)
- Accent: #38bdf8 (surface blue)
- Alert: #f59e0b (amber for breaches)
- Success: #22c55e

**Icon Concept**: Minimal whale tail breaking water surface

---

## Alert Types to Implement

### 1. Breach Alerts (Core - Phase 1)
Large trades from top 100 wallets — when whales "breach the surface."

```typescript
interface BreachAlert {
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
    outcome: "YES" | "NO";
    usdAmount: number;
    price: number;
    timestamp: Date;
  };
  aiContext?: string; // AI-generated insight
}
```

### 2. Odds Shift Alerts (Phase 2)
Significant probability movements in short timeframes.

```typescript
interface OddsShiftAlert {
  type: "ODDS_SHIFT";
  market: string;
  marketSlug: string;
  previousOdds: number;
  currentOdds: number;
  shiftPercent: number;      // e.g., 15 = 15% swing
  timeframeMinutes: number;  // e.g., 60 = 1 hour
  volume24h: number;
  possibleCause?: "WHALE_ACTIVITY" | "HIGH_VOLUME" | "NEWS" | "UNKNOWN";
}
```

### 3. Pod Alerts (Phase 2)
Multiple whales taking the same position — a "pod" forming.

```typescript
interface PodAlert {
  type: "POD";
  market: string;
  marketSlug: string;
  outcome: "YES" | "NO";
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
```

### 4. Arbitrage Alerts (Phase 3)
Cross-market pricing inefficiencies.

```typescript
interface ArbAlert {
  type: "ARB_OPPORTUNITY";
  description: string;
  marketA: { slug: string; outcome: string; price: number };
  marketB: { slug: string; outcome: string; price: number };
  impliedProbabilityGap: number;
  potentialReturnPercent: number;
  confidence: "LOW" | "MEDIUM" | "HIGH";
}
```

---

## Phase 0: Grant Application (Do This First!)

Before coding, apply for the Polymarket Builder Grant:

1. **Go to**: https://builders.polymarket.com
2. **Prepare pitch**:
   - Project: "Breach — Farcaster Miniapp for Whale Tracking"
   - Unique value: First Farcaster-native whale tracker with copy trading
   - Distribution: Farcaster's crypto-native social graph (viral alerts)
   - Revenue: Builder codes drive platform volume
3. **Grant range**: $75k-$100k
4. **Timeline**: Apply Week 0, continue building while waiting

---

## Phase 1: Core Breach Detection (Week 1-2)

### Task 1.1: Initialize Project
```bash
npx create-next-app@latest breach --typescript --tailwind --app --src-dir
cd breach
npm install @neynar/nodejs-sdk pg zod ethers@5
```

### Task 1.2: Database Schema (scripts/setup-db.sql)

```sql
-- Whale wallets (top 100 by PnL)
CREATE TABLE whales (
  address VARCHAR(42) PRIMARY KEY,
  username VARCHAR(255),
  total_pnl DECIMAL(20,2),
  total_volume DECIMAL(20,2),
  win_rate DECIMAL(5,2),
  markets_won INTEGER DEFAULT 0,
  markets_lost INTEGER DEFAULT 0,
  rank INTEGER,
  last_updated TIMESTAMP DEFAULT NOW()
);

-- Breaches (whale trades, all sizes for context)
CREATE TABLE breaches (
  id SERIAL PRIMARY KEY,
  whale_address VARCHAR(42) REFERENCES whales(address),
  market_id VARCHAR(255),
  market_title VARCHAR(500),
  market_slug VARCHAR(255),
  side VARCHAR(4),
  outcome VARCHAR(10),
  usd_amount DECIMAL(20,2),
  price DECIMAL(5,4),
  timestamp TIMESTAMP,
  tx_hash VARCHAR(66),
  is_major BOOLEAN DEFAULT FALSE,  -- TRUE if >= threshold
  notified BOOLEAN DEFAULT FALSE,
  ai_context TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Market odds history (for shift detection)
CREATE TABLE market_odds (
  id SERIAL PRIMARY KEY,
  market_id VARCHAR(255),
  market_slug VARCHAR(255),
  market_title VARCHAR(500),
  yes_price DECIMAL(5,4),
  no_price DECIMAL(5,4),
  volume_24h DECIMAL(20,2),
  recorded_at TIMESTAMP DEFAULT NOW()
);

-- Users
CREATE TABLE users (
  fid INTEGER PRIMARY KEY,
  username VARCHAR(255),
  notification_token TEXT,
  notification_url TEXT,
  alert_threshold INTEGER DEFAULT 50000,
  alerts_enabled JSONB DEFAULT '{"breaches": true, "oddsShifts": true, "pods": true, "arb": false}',
  followed_whales TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Notifications sent
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  fid INTEGER REFERENCES users(fid),
  alert_type VARCHAR(50),
  alert_data JSONB,
  sent_at TIMESTAMP DEFAULT NOW(),
  opened BOOLEAN DEFAULT FALSE,
  opened_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_breaches_timestamp ON breaches(timestamp DESC);
CREATE INDEX idx_breaches_amount ON breaches(usd_amount DESC);
CREATE INDEX idx_breaches_market ON breaches(market_slug);
CREATE INDEX idx_breaches_major ON breaches(is_major) WHERE is_major = TRUE;
CREATE INDEX idx_market_odds_recorded ON market_odds(market_slug, recorded_at DESC);
CREATE INDEX idx_users_notifications ON users(fid) WHERE notification_token IS NOT NULL;
```

### Task 1.3: Polymarket API Client (src/lib/polymarket.ts)

```typescript
const DATA_API = "https://data-api.polymarket.com";
const GAMMA_API = "https://gamma-api.polymarket.com";

export interface Whale {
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

export async function getLeaderboard(limit = 100): Promise<Whale[]> {
  const res = await fetch(`${DATA_API}/v1/leaderboard?window=all&limit=${limit}`);
  if (!res.ok) throw new Error(`Leaderboard fetch failed: ${res.status}`);
  return res.json();
}

export async function getWalletActivity(
  address: string, 
  options?: { type?: string; limit?: number; start?: number; end?: number }
): Promise<Trade[]> {
  const params = new URLSearchParams({
    user: address,
    type: options?.type || "TRADE",
    limit: String(options?.limit || 50),
  });
  if (options?.start) params.set("start", String(options.start));
  if (options?.end) params.set("end", String(options.end));
  
  const res = await fetch(`${DATA_API}/activity?${params}`);
  if (!res.ok) throw new Error(`Activity fetch failed: ${res.status}`);
  return res.json();
}

export async function getWalletPositions(address: string): Promise<Position[]> {
  const res = await fetch(`${DATA_API}/positions?user=${address}`);
  if (!res.ok) throw new Error(`Positions fetch failed: ${res.status}`);
  return res.json();
}

export async function getMarkets(options?: { 
  active?: boolean; 
  limit?: number;
  offset?: number;
}): Promise<any[]> {
  const params = new URLSearchParams({
    limit: String(options?.limit || 100),
    offset: String(options?.offset || 0),
  });
  if (options?.active) params.set("active", "true");
  
  const res = await fetch(`${GAMMA_API}/markets?${params}`);
  if (!res.ok) throw new Error(`Markets fetch failed: ${res.status}`);
  return res.json();
}

export async function getMarketBySlug(slug: string): Promise<any> {
  const res = await fetch(`${GAMMA_API}/markets?slug=${slug}`);
  if (!res.ok) throw new Error(`Market fetch failed: ${res.status}`);
  const markets = await res.json();
  return markets[0];
}
```

### Task 1.4: Breach Detector Service (src/services/breach-detector.ts)

```typescript
import { getLeaderboard, getWalletActivity } from "@/lib/polymarket";
import { db } from "@/lib/db";
import { generateTradeContext } from "@/lib/ai-context";

export async function syncWhales(): Promise<number> {
  const leaderboard = await getLeaderboard(100);
  let synced = 0;
  
  for (const whale of leaderboard) {
    await db.query(`
      INSERT INTO whales (address, username, total_pnl, total_volume, rank, last_updated)
      VALUES ($1, $2, $3, $4, $5, NOW())
      ON CONFLICT (address) DO UPDATE SET
        username = $2, total_pnl = $3, total_volume = $4, rank = $5, last_updated = NOW()
    `, [whale.proxyWallet, whale.userName, whale.pnl, whale.vol, parseInt(whale.rank)]);
    synced++;
  }
  
  return synced;
}

export async function detectBreaches(
  threshold: number = 50000
): Promise<BreachAlert[]> {
  const whales = await db.query(
    "SELECT address, username, win_rate, total_pnl FROM whales ORDER BY rank"
  );
  const alerts: BreachAlert[] = [];
  
  // Get last check timestamp
  const lastCheck = await db.query(
    "SELECT MAX(timestamp) as last FROM breaches"
  );
  const since = lastCheck.rows[0]?.last 
    ? Math.floor(new Date(lastCheck.rows[0].last).getTime() / 1000)
    : Math.floor(Date.now() / 1000) - 300; // Default: 5 min ago
  
  for (const whale of whales.rows) {
    try {
      const trades = await getWalletActivity(whale.address, {
        type: "TRADE",
        start: since,
        limit: 20
      });
      
      for (const trade of trades) {
        // Check if already recorded
        const exists = await db.query(
          "SELECT 1 FROM breaches WHERE tx_hash = $1",
          [trade.transactionHash]
        );
        if (exists.rows.length > 0) continue;
        
        const usdAmount = trade.size * trade.price;
        const isMajor = usdAmount >= threshold;
        
        // Generate AI context for major breaches
        let aiContext = null;
        if (isMajor) {
          try {
            aiContext = await generateTradeContext(
              { username: whale.username, winRate: whale.win_rate || 0, totalPnl: whale.total_pnl },
              { market: trade.title, side: trade.side, outcome: trade.outcome, price: trade.price, usdAmount },
              [] // Historical trades - can enhance later
            );
          } catch (e) {
            console.error("AI context generation failed:", e);
          }
        }
        
        // Insert breach
        await db.query(`
          INSERT INTO breaches 
          (whale_address, market_id, market_title, market_slug, side, outcome, 
           usd_amount, price, timestamp, tx_hash, is_major, ai_context)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, to_timestamp($9), $10, $11, $12)
        `, [
          whale.address, trade.conditionId, trade.title, trade.slug,
          trade.side, trade.outcome, usdAmount, trade.price,
          trade.timestamp, trade.transactionHash, isMajor, aiContext
        ]);
        
        // Create alert for major breaches
        if (isMajor) {
          alerts.push({
            type: "BREACH",
            whale: {
              address: whale.address,
              username: whale.username,
              winRate: whale.win_rate || 0,
              totalPnl: whale.total_pnl
            },
            trade: {
              market: trade.title,
              marketSlug: trade.slug,
              side: trade.side,
              outcome: trade.outcome,
              usdAmount,
              price: trade.price,
              timestamp: new Date(trade.timestamp * 1000)
            },
            aiContext
          });
        }
      }
    } catch (e) {
      console.error(`Failed to fetch trades for ${whale.address}:`, e);
    }
  }
  
  return alerts;
}
```

### Task 1.5: Cron Endpoint (src/app/api/cron/route.ts)

```typescript
import { NextResponse } from "next/server";
import { syncWhales, detectBreaches } from "@/services/breach-detector";
import { sendBreachAlerts } from "@/services/notification";

export const runtime = "nodejs";
export const maxDuration = 60; // 60 seconds max

export async function GET(request: Request) {
  // Verify cron secret in production
  const authHeader = request.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  const startTime = Date.now();
  
  try {
    // Sync whale leaderboard
    const whalesSynced = await syncWhales();
    
    // Detect new breaches
    const threshold = parseInt(process.env.ALERT_THRESHOLD_DEFAULT || "50000");
    const breaches = await detectBreaches(threshold);
    
    // Send notifications for new breaches
    let notificationsSent = 0;
    if (breaches.length > 0) {
      notificationsSent = await sendBreachAlerts(breaches);
    }
    
    const duration = Date.now() - startTime;
    
    return NextResponse.json({
      success: true,
      whalesSynced,
      breachesDetected: breaches.length,
      notificationsSent,
      durationMs: duration,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Cron error:", error);
    return NextResponse.json({ 
      error: "Cron failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
```

### Task 1.6: Notification Service (src/services/notification.ts)

```typescript
import { NeynarAPIClient, Configuration } from "@neynar/nodejs-sdk";

const config = new Configuration({ apiKey: process.env.NEYNAR_API_KEY! });
const neynar = new NeynarAPIClient(config);

export async function sendBreachAlerts(breaches: BreachAlert[]): Promise<number> {
  let sent = 0;
  
  for (const breach of breaches) {
    const { whale, trade, aiContext } = breach;
    
    // Format notification
    const title = `🐋 Breach Alert: ${whale.username}`;
    const body = `${trade.side} $${Math.round(trade.usdAmount).toLocaleString()} ${trade.outcome} on "${trade.market.slice(0, 50)}${trade.market.length > 50 ? '...' : ''}"`;
    
    try {
      await neynar.publishFrameNotifications({
        targetFids: [], // Empty = all users with notifications enabled
        notification: {
          title,
          body,
          target_url: `${process.env.NEXT_PUBLIC_APP_URL}/whale/${whale.address}`
        }
      });
      sent++;
    } catch (e) {
      console.error("Failed to send notification:", e);
    }
  }
  
  return sent;
}
```

---

## Phase 2: Enhanced Alerts (Week 3)

### Odds Shift Detection (src/services/odds-monitor.ts)

```typescript
import { db } from "@/lib/db";

export async function recordMarketOdds(): Promise<void> {
  // Fetch active markets and record current prices
  const markets = await getMarkets({ active: true, limit: 200 });
  
  for (const market of markets) {
    await db.query(`
      INSERT INTO market_odds (market_id, market_slug, market_title, yes_price, no_price, volume_24h)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [
      market.conditionId,
      market.slug,
      market.question,
      market.outcomePrices?.[0] || 0,
      market.outcomePrices?.[1] || 0,
      market.volume24hr || 0
    ]);
  }
}

export async function detectOddsShifts(
  minShiftPercent: number = 10,
  timeframeMinutes: number = 60
): Promise<OddsShiftAlert[]> {
  const alerts: OddsShiftAlert[] = [];
  const cutoff = new Date(Date.now() - timeframeMinutes * 60 * 1000);
  
  const shifts = await db.query(`
    WITH ranked AS (
      SELECT 
        market_slug,
        market_title,
        yes_price,
        volume_24h,
        recorded_at,
        ROW_NUMBER() OVER (PARTITION BY market_slug ORDER BY recorded_at ASC) as rn_first,
        ROW_NUMBER() OVER (PARTITION BY market_slug ORDER BY recorded_at DESC) as rn_last
      FROM market_odds
      WHERE recorded_at > $1
    )
    SELECT 
      f.market_slug,
      f.market_title,
      f.yes_price as previous_odds,
      l.yes_price as current_odds,
      l.volume_24h,
      ((l.yes_price - f.yes_price) * 100) as shift_percent
    FROM ranked f
    JOIN ranked l ON f.market_slug = l.market_slug
    WHERE f.rn_first = 1 AND l.rn_last = 1
      AND ABS((l.yes_price - f.yes_price) * 100) >= $2
  `, [cutoff, minShiftPercent]);
  
  for (const row of shifts.rows) {
    // Check if whale activity correlates
    const whaleActivity = await db.query(`
      SELECT COUNT(*) as count FROM breaches
      WHERE market_slug = $1 AND timestamp > $2
    `, [row.market_slug, cutoff]);
    
    alerts.push({
      type: "ODDS_SHIFT",
      market: row.market_title,
      marketSlug: row.market_slug,
      previousOdds: parseFloat(row.previous_odds),
      currentOdds: parseFloat(row.current_odds),
      shiftPercent: parseFloat(row.shift_percent),
      timeframeMinutes,
      volume24h: parseFloat(row.volume_24h),
      possibleCause: whaleActivity.rows[0].count > 0 ? "WHALE_ACTIVITY" : "UNKNOWN"
    });
  }
  
  return alerts;
}
```

### Pod Detection (Whale Confluence)

```typescript
export async function detectPods(
  timeframeHours: number = 24,
  minWhales: number = 3
): Promise<PodAlert[]> {
  const cutoff = new Date(Date.now() - timeframeHours * 60 * 60 * 1000);
  
  const pods = await db.query(`
    SELECT 
      b.market_slug, 
      b.market_title,
      b.outcome,
      json_agg(json_build_object(
        'address', b.whale_address,
        'username', w.username,
        'amount', b.usd_amount,
        'timestamp', b.timestamp
      ) ORDER BY b.usd_amount DESC) as whales,
      SUM(b.usd_amount) as total_amount,
      COUNT(DISTINCT b.whale_address) as whale_count
    FROM breaches b
    JOIN whales w ON w.address = b.whale_address
    WHERE b.timestamp > $1 AND b.side = 'BUY'
    GROUP BY b.market_slug, b.market_title, b.outcome
    HAVING COUNT(DISTINCT b.whale_address) >= $2
    ORDER BY total_amount DESC
  `, [cutoff, minWhales]);
  
  return pods.rows.map(row => ({
    type: "POD" as const,
    market: row.market_title,
    marketSlug: row.market_slug,
    outcome: row.outcome,
    whales: row.whales,
    totalAmount: parseFloat(row.total_amount),
    whaleCount: parseInt(row.whale_count),
    timeframeHours
  }));
}
```

---

## Phase 3: AI Context Layer (Week 4)

### AI Trade Analysis (src/lib/ai-context.ts)

```typescript
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

export async function generateTradeContext(
  whale: { username: string; winRate: number; totalPnl: number },
  trade: { market: string; side: string; outcome: string; price: number; usdAmount: number },
  historicalTrades: Array<{ market: string; outcome: string; pnl: number }>
): Promise<string> {
  const prompt = `You are a prediction market analyst for Breach, a whale tracking app. Generate a 1-2 sentence insight about this trade.

Whale: ${whale.username}
Win Rate: ${(whale.winRate * 100).toFixed(1)}%
Total PnL: $${whale.totalPnl.toLocaleString()}

Trade:
- Market: ${trade.market}
- Position: ${trade.side} ${trade.outcome} at ${(trade.price * 100).toFixed(0)}¢
- Size: $${trade.usdAmount.toLocaleString()}

${historicalTrades.length > 0 ? `Recent History:\n${historicalTrades.slice(0, 3).map(t => 
  `- ${t.market}: ${t.pnl > 0 ? "Won" : "Lost"} $${Math.abs(t.pnl).toLocaleString()}`
).join("\n")}` : ""}

Provide a brief, actionable insight. Be specific and data-driven. No fluff.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 100,
    messages: [{ role: "user", content: prompt }]
  });
  
  return response.content[0].type === "text" ? response.content[0].text : "";
}
```

---

## Phase 4: Copy Trading (Week 5)

### Polymarket CLOB Integration

```typescript
import { ClobClient, Side } from "@polymarket/clob-client";
import { Wallet } from "ethers";

export async function executeCopyTrade(
  userPrivateKey: string,
  tokenId: string,
  side: "BUY" | "SELL",
  amount: number,
  price: number
): Promise<{ orderId: string; success: boolean }> {
  const signer = new Wallet(userPrivateKey);
  
  const client = new ClobClient(
    "https://clob.polymarket.com",
    137, // Polygon
    signer
  );
  
  const creds = await client.createOrDeriveApiKey();
  
  const response = await client.createAndPostOrder({
    tokenID: tokenId,
    price,
    size: amount / price,
    side: side === "BUY" ? Side.BUY : Side.SELL,
  });
  
  return {
    orderId: response.orderID,
    success: response.success
  };
}
```

---

## Farcaster Manifest (src/app/.well-known/farcaster.json/route.ts)

```typescript
import { NextResponse } from "next/server";

export async function GET() {
  const manifest = {
    accountAssociation: {
      header: process.env.FARCASTER_HEADER!,
      payload: process.env.FARCASTER_PAYLOAD!,
      signature: process.env.FARCASTER_SIGNATURE!
    },
    miniapp: {
      version: "1",
      name: "Breach",
      iconUrl: `${process.env.NEXT_PUBLIC_APP_URL}/icon.png`,
      homeUrl: process.env.NEXT_PUBLIC_APP_URL!,
      splashImageUrl: `${process.env.NEXT_PUBLIC_APP_URL}/splash.png`,
      splashBackgroundColor: "#0f172a",
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook`,
      // Optional metadata for app store
      subtitle: "Surface the smart money",
      description: "Track Polymarket whales. Get alerts when they breach. Copy trade with one tap.",
      primaryCategory: "finance",
      tags: ["polymarket", "whales", "trading", "predictions"]
    }
  };
  
  return NextResponse.json(manifest);
}
```

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://...

# Polymarket Builder (apply at builders.polymarket.com)
POLYMARKET_BUILDER_API_KEY=
POLYMARKET_BUILDER_SECRET=
POLYMARKET_BUILDER_PASSPHRASE=

# Farcaster Manifest (generate at farcaster.xyz)
FARCASTER_HEADER=
FARCASTER_PAYLOAD=
FARCASTER_SIGNATURE=

# Neynar
NEYNAR_API_KEY=

# AI (for trade context)
ANTHROPIC_API_KEY=

# App
NEXT_PUBLIC_APP_URL=https://breach.money
CRON_SECRET=your-random-secret-here
ALERT_THRESHOLD_DEFAULT=50000
```

---

## Key Dependencies

```json
{
  "name": "breach",
  "version": "0.1.0",
  "dependencies": {
    "next": "^14.0.0",
    "@farcaster/frame-sdk": "latest",
    "@neynar/nodejs-sdk": "^2.0.0",
    "@polymarket/clob-client": "^4.0.0",
    "@anthropic-ai/sdk": "^0.30.0",
    "ethers": "^5.8.0",
    "pg": "^8.11.0",
    "zod": "^3.22.0"
  }
}
```

---

## Milestones

| Week | Milestone | Success Criteria |
|------|-----------|------------------|
| 0 | Grant Application | Submitted to Polymarket Builders |
| 1 | Breach Detection | Top 100 whales syncing, trades detected |
| 2 | Miniapp Live | Farcaster manifest, dashboard UI |
| 3 | Notifications | Push alerts for $50k+ breaches |
| 3.5 | Odds + Pods | Shift detection, confluence alerts |
| 4 | AI Context | Trade insights generating |
| 5 | Copy Trading | One-tap execution via CLOB |
| 6+ | Data API | Monetize breach feeds to other builders |

---

## First Task

Let's start by initializing the project and creating the Polymarket API client. Begin with:

1. `npx create-next-app@latest breach --typescript --tailwind --app --src-dir`
2. Set up the database schema in `scripts/setup-db.sql`
3. Build `src/lib/polymarket.ts` with the data fetching functions
4. Create a simple test page that displays the top 10 whales from the leaderboard

---

## PROMPT END

---

## Quick Reference Links

- **Polymarket Builder Program**: https://builders.polymarket.com
- **Polymarket Data API**: https://docs.polymarket.com/developers/misc-endpoints/data-api-activity
- **Farcaster Miniapp Spec**: https://miniapps.farcaster.xyz/docs/specification
- **Neynar Notifications**: https://docs.neynar.com/docs/send-notifications-to-mini-app-users
- **CLOB Client**: https://github.com/Polymarket/clob-client
