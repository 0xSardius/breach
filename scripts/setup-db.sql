-- Breach Database Schema
-- Run: psql $DATABASE_URL < scripts/setup-db.sql

-- Whale wallets (top 100 by PnL)
CREATE TABLE IF NOT EXISTS whales (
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
CREATE TABLE IF NOT EXISTS breaches (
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
  is_major BOOLEAN DEFAULT FALSE,
  notified BOOLEAN DEFAULT FALSE,
  ai_context TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Market odds history (for shift detection)
CREATE TABLE IF NOT EXISTS market_odds (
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
CREATE TABLE IF NOT EXISTS users (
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
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  fid INTEGER REFERENCES users(fid),
  alert_type VARCHAR(50),
  alert_data JSONB,
  sent_at TIMESTAMP DEFAULT NOW(),
  opened BOOLEAN DEFAULT FALSE,
  opened_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_breaches_timestamp ON breaches(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_breaches_amount ON breaches(usd_amount DESC);
CREATE INDEX IF NOT EXISTS idx_breaches_market ON breaches(market_slug);
CREATE INDEX IF NOT EXISTS idx_breaches_major ON breaches(is_major) WHERE is_major = TRUE;
CREATE INDEX IF NOT EXISTS idx_breaches_tx_hash ON breaches(tx_hash);
CREATE INDEX IF NOT EXISTS idx_market_odds_recorded ON market_odds(market_slug, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_notifications ON users(fid) WHERE notification_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_whales_rank ON whales(rank);
