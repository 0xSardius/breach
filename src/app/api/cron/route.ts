import { NextResponse } from "next/server";
import { syncWhales, detectBreaches } from "@/services/breach-detector";
import { sendBreachAlerts } from "@/services/notification";

export const runtime = "nodejs";
export const maxDuration = 60;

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
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Cron error:", error);
    return NextResponse.json(
      {
        error: "Cron failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
