# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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
