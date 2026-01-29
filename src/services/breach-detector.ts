import { getLeaderboard, getWalletActivity } from "@/lib/polymarket";
import { db } from "@/lib/db";
import { generateTradeContext } from "@/lib/ai-context";
import type { BreachAlert } from "@/lib/types";

export async function syncWhales(): Promise<number> {
  const leaderboard = await getLeaderboard(100);
  let synced = 0;

  for (const whale of leaderboard) {
    await db.query(
      `
      INSERT INTO whales (address, username, total_pnl, total_volume, rank, last_updated)
      VALUES ($1, $2, $3, $4, $5, NOW())
      ON CONFLICT (address) DO UPDATE SET
        username = $2, total_pnl = $3, total_volume = $4, rank = $5, last_updated = NOW()
    `,
      [whale.proxyWallet, whale.userName, whale.pnl, whale.vol, parseInt(whale.rank)]
    );
    synced++;
  }

  return synced;
}

export async function detectBreaches(threshold: number = 50000): Promise<BreachAlert[]> {
  const whales = await db.query<{
    address: string;
    username: string;
    win_rate: number;
    total_pnl: number;
  }>("SELECT address, username, win_rate, total_pnl FROM whales ORDER BY rank");

  const alerts: BreachAlert[] = [];

  // Get last check timestamp
  const lastCheck = await db.query<{ last: Date | null }>(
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
        limit: 20,
      });

      for (const trade of trades) {
        // Check if already recorded
        const exists = await db.query("SELECT 1 FROM breaches WHERE tx_hash = $1", [
          trade.transactionHash,
        ]);
        if (exists.rows.length > 0) continue;

        const usdAmount = trade.size * trade.price;
        const isMajor = usdAmount >= threshold;

        // Generate AI context for major breaches
        let aiContext: string | null = null;
        if (isMajor && process.env.ANTHROPIC_API_KEY) {
          try {
            aiContext = await generateTradeContext(
              {
                username: whale.username,
                winRate: whale.win_rate || 0,
                totalPnl: whale.total_pnl,
              },
              {
                market: trade.title,
                side: trade.side,
                outcome: trade.outcome,
                price: trade.price,
                usdAmount,
              },
              []
            );
          } catch (e) {
            console.error("AI context generation failed:", e);
          }
        }

        // Insert breach
        await db.query(
          `
          INSERT INTO breaches
          (whale_address, market_id, market_title, market_slug, side, outcome,
           usd_amount, price, timestamp, tx_hash, is_major, ai_context)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, to_timestamp($9), $10, $11, $12)
        `,
          [
            whale.address,
            trade.conditionId,
            trade.title,
            trade.slug,
            trade.side,
            trade.outcome,
            usdAmount,
            trade.price,
            trade.timestamp,
            trade.transactionHash,
            isMajor,
            aiContext,
          ]
        );

        // Create alert for major breaches
        if (isMajor) {
          alerts.push({
            type: "BREACH",
            whale: {
              address: whale.address,
              username: whale.username,
              winRate: whale.win_rate || 0,
              totalPnl: whale.total_pnl,
            },
            trade: {
              market: trade.title,
              marketSlug: trade.slug,
              side: trade.side,
              outcome: trade.outcome,
              usdAmount,
              price: trade.price,
              timestamp: new Date(trade.timestamp * 1000),
            },
            aiContext,
          });
        }
      }
    } catch (e) {
      console.error(`Failed to fetch trades for ${whale.address}:`, e);
    }
  }

  return alerts;
}
