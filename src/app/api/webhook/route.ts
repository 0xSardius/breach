import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Farcaster webhook events
interface WebhookEvent {
  event: "frame_added" | "frame_removed" | "notifications_enabled" | "notifications_disabled";
  notificationDetails?: {
    url: string;
    token: string;
  };
  fid: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: WebhookEvent = await request.json();
    const { event, fid, notificationDetails } = body;

    console.log(`Webhook received: ${event} for fid ${fid}`);

    switch (event) {
      case "frame_added":
        // User added the miniapp
        await db.query(
          `INSERT INTO users (fid, created_at, updated_at)
           VALUES ($1, NOW(), NOW())
           ON CONFLICT (fid) DO UPDATE SET updated_at = NOW()`,
          [fid]
        );
        break;

      case "frame_removed":
        // User removed the miniapp - clear their notification settings
        await db.query(
          `UPDATE users SET notification_token = NULL, notification_url = NULL, updated_at = NOW()
           WHERE fid = $1`,
          [fid]
        );
        break;

      case "notifications_enabled":
        // User enabled notifications
        if (notificationDetails) {
          await db.query(
            `INSERT INTO users (fid, notification_url, notification_token, created_at, updated_at)
             VALUES ($1, $2, $3, NOW(), NOW())
             ON CONFLICT (fid) DO UPDATE SET
               notification_url = $2,
               notification_token = $3,
               updated_at = NOW()`,
            [fid, notificationDetails.url, notificationDetails.token]
          );
        }
        break;

      case "notifications_disabled":
        // User disabled notifications
        await db.query(
          `UPDATE users SET notification_token = NULL, notification_url = NULL, updated_at = NOW()
           WHERE fid = $1`,
          [fid]
        );
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
