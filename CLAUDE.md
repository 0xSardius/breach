# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Current Progress (Session: Jan 28, 2026)

### What's Built
- [x] Database schema (`scripts/setup-db.sql`) - whales, breaches, market_odds, users, notifications
- [x] Core libs (`src/lib/`) - db.ts, polymarket.ts, types.ts, ai-context.ts
- [x] Services (`src/services/`) - breach-detector.ts, notification.ts
- [x] API routes - /api/cron, /api/webhook, /api/whales, /api/breaches
- [x] Farcaster manifest at /.well-known/farcaster.json
- [x] Railway config (railway.json)
- [x] Basic dashboard UI (src/app/page.tsx)
- [x] Pushed to GitHub: https://github.com/0xSardius/breach.git

### NOT Yet Built
- [ ] odds-monitor.ts (Phase 2 - odds shift detection)
- [ ] arb-detector.ts (Phase 3 - arbitrage alerts)
- [ ] Pod detection logic
- [ ] Copy trading via CLOB
- [ ] Settings page UI
- [ ] Whale detail page (/whale/[address])
- [ ] Market detail page (/market/[slug])

---

## NEXT STEPS (Start Here Next Session)

### 1. Railway Setup (Do First)
1. Go to https://railway.com and create new project
2. Connect GitHub repo: `0xSardius/breach`
3. Add PostgreSQL database (Railway auto-sets DATABASE_URL)
4. Set environment variables in Railway dashboard:
   ```
   NEYNAR_API_KEY=<your key>
   ANTHROPIC_API_KEY=<your key>
   NEXT_PUBLIC_APP_URL=https://<your-app>.railway.app
   CRON_SECRET=<generate random string>
   ```
5. Deploy and get your app URL

### 2. Initialize Database
```bash
# In Railway shell or locally with DATABASE_URL set
psql $DATABASE_URL < scripts/setup-db.sql
```

### 3. Set Up Cron Job
Railway cron job to hit `/api/cron` every 2-5 minutes:
- URL: `https://<your-app>.railway.app/api/cron`
- Header: `Authorization: Bearer <CRON_SECRET>`
- Schedule: `*/3 * * * *` (every 3 minutes)

### 4. Farcaster Manifest Signing
1. Go to https://warpcast.com/~/developers
2. Generate manifest signing keys
3. Add to Railway env vars: FARCASTER_HEADER, FARCASTER_PAYLOAD, FARCASTER_SIGNATURE

### 5. Test the Flow
1. Hit /api/cron manually to sync whales
2. Check /api/whales returns data
3. Check dashboard shows "No breaches yet" (expected initially)

---

## Project Overview

Breach is a Farcaster miniapp that tracks the top 100 Polymarket wallets by PnL and sends alerts when whales make large trades ("breach the surface"). Users can configure alert thresholds and copy trade directly from the app.

## Tech Stack

- **Framework**: Next.js 14+ with App Router, TypeScript
- **Database**: PostgreSQL (Railway)
- **Deployment**: Railway
- **Styling**: Tailwind CSS
- **APIs**: Polymarket Data API, CLOB API, Gamma API, Neynar SDK, Anthropic SDK

## Project Initialization

```bash
npx create-next-app@latest breach --typescript --tailwind --app --src-dir
npm install @neynar/nodejs-sdk @farcaster/frame-sdk @polymarket/clob-client @anthropic-ai/sdk pg zod ethers@5
```

## API Endpoints

Polymarket APIs:
- Data API: `https://data-api.polymarket.com` (leaderboard, activity, positions)
- Gamma API: `https://gamma-api.polymarket.com` (markets)
- CLOB: `https://clob.polymarket.com` (order execution)

## Architecture

### Core Services (`src/services/`)
- `breach-detector.ts` - Syncs whale leaderboard, detects large trades
- `odds-monitor.ts` - Records market odds history, detects probability shifts
- `notification.ts` - Dispatches alerts via Neynar to Farcaster users

### API Routes (`src/app/api/`)
- `/api/cron` - Polling endpoint for whale sync and breach detection
- `/api/webhook` - Farcaster webhook handler for user events
- `/api/whales`, `/api/breaches`, `/api/alerts`, `/api/odds` - Data endpoints

### Farcaster Integration
- Manifest at `/.well-known/farcaster.json` defines miniapp metadata
- Notifications sent via Neynar SDK's `publishFrameNotifications`

## Alert Types

1. **Breach Alerts** - Large trades (default threshold: $50k) from top 100 wallets
2. **Odds Shift Alerts** - Significant probability movements (>10%) within 1 hour
3. **Pod Alerts** - Multiple whales (3+) taking same position within 24 hours
4. **Arb Alerts** - Cross-market pricing inefficiencies

## Database Schema

Key tables: `whales`, `breaches`, `market_odds`, `users`, `notifications`

Initialize with: `psql $DATABASE_URL < scripts/setup-db.sql`

## Environment Variables

Required:
- `DATABASE_URL` - PostgreSQL connection string
- `NEYNAR_API_KEY` - Farcaster notifications
- `ANTHROPIC_API_KEY` - AI trade context generation
- `NEXT_PUBLIC_APP_URL` - Production URL
- `CRON_SECRET` - Secure cron endpoint
- `FARCASTER_HEADER`, `FARCASTER_PAYLOAD`, `FARCASTER_SIGNATURE` - Manifest signing
- `POLYMARKET_BUILDER_API_KEY`, `POLYMARKET_BUILDER_SECRET`, `POLYMARKET_BUILDER_PASSPHRASE` - Copy trading

## Branding

- Colors: Primary #0f172a (deep ocean), Accent #38bdf8 (surface blue), Alert #f59e0b (amber)
- Icon: Whale tail breaking water surface

## Claude Code Skills

Use these skills when working on relevant features:
- **polymarket** - For Polymarket API integration, CLOB trading, market data, WebSocket streaming, and leaderboard queries
- **viem** - For low-level EVM/Polygon blockchain interactions, contract calls, transaction signing
- **wagmi** - For React hooks with wallet connections (useAccount, useConnect, useContractRead/Write)
- **vercel-react-best-practices** - For Next.js performance patterns and optimizations

## MCP Tools

- **Neynar MCP** - Available for Farcaster API interactions (user lookups, notifications, casts)

## Documentation

- `farcaster-docs.txt` - Comprehensive Farcaster Mini Apps documentation (SDK, Quick Auth, notifications, manifest spec)
- `BREACH_CLAUDE_CODE_PROMPT.md` - Full project specification with code examples

## Git Workflow

- Commit features modularly (one feature/fix per commit)
- Do NOT include "Co-Authored-By" lines in commits
- Use conventional commit messages: `feat:`, `fix:`, `refactor:`, `docs:`
