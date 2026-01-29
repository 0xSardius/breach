import { NeynarAPIClient, Configuration } from "@neynar/nodejs-sdk";
import { db } from "@/lib/db";
import type { BreachAlert } from "@/lib/types";

function getNeynarClient() {
  if (!process.env.NEYNAR_API_KEY) {
    throw new Error("NEYNAR_API_KEY is required");
  }
  const config = new Configuration({ apiKey: process.env.NEYNAR_API_KEY });
  return new NeynarAPIClient(config);
}

export async function sendBreachAlerts(breaches: BreachAlert[]): Promise<number> {
  const neynar = getNeynarClient();
  let sent = 0;

  // Get all users with notifications enabled
  const users = await db.query<{ fid: number; notification_url: string; notification_token: string }>(
    `SELECT fid, notification_url, notification_token
     FROM users
     WHERE notification_token IS NOT NULL
     AND (alerts_enabled->>'breaches')::boolean = true`
  );

  if (users.rows.length === 0) {
    console.log("No users with notifications enabled");
    return 0;
  }

  const targetFids = users.rows.map((u) => u.fid);

  for (const breach of breaches) {
    const { whale, trade } = breach;

    // Format notification
    const title = `Breach: ${whale.username}`;
    const marketPreview =
      trade.market.length > 50 ? `${trade.market.slice(0, 47)}...` : trade.market;
    const body = `${trade.side} $${Math.round(trade.usdAmount).toLocaleString()} ${trade.outcome} on "${marketPreview}"`;

    try {
      await neynar.publishFrameNotifications({
        targetFids,
        notification: {
          title,
          body,
          targetUrl: `${process.env.NEXT_PUBLIC_APP_URL}/whale/${whale.address}`,
        },
      });

      // Record notifications sent
      for (const fid of targetFids) {
        await db.query(
          `INSERT INTO notifications (fid, alert_type, alert_data) VALUES ($1, $2, $3)`,
          [fid, "BREACH", JSON.stringify(breach)]
        );
      }

      sent++;
    } catch (e) {
      console.error("Failed to send notification:", e);
    }
  }

  return sent;
}
