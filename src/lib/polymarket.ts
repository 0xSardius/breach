import type { LeaderboardWhale, Trade, Position, Market } from "./types";

const DATA_API = "https://data-api.polymarket.com";
const GAMMA_API = "https://gamma-api.polymarket.com";

export async function getLeaderboard(limit = 100): Promise<LeaderboardWhale[]> {
  const res = await fetch(`${DATA_API}/leaderboard?window=all&limit=${limit}`);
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
}): Promise<Market[]> {
  const params = new URLSearchParams({
    limit: String(options?.limit || 100),
    offset: String(options?.offset || 0),
  });
  if (options?.active) params.set("active", "true");

  const res = await fetch(`${GAMMA_API}/markets?${params}`);
  if (!res.ok) throw new Error(`Markets fetch failed: ${res.status}`);
  return res.json();
}

export async function getMarketBySlug(slug: string): Promise<Market | undefined> {
  const res = await fetch(`${GAMMA_API}/markets?slug=${slug}`);
  if (!res.ok) throw new Error(`Market fetch failed: ${res.status}`);
  const markets = await res.json();
  return markets[0];
}
