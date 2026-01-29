import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);
  const majorOnly = searchParams.get("major") === "true";

  try {
    const result = await db.query(
      `
      SELECT b.id, b.whale_address, w.username, b.market_title, b.market_slug,
             b.side, b.outcome, b.usd_amount, b.price, b.timestamp, b.ai_context, b.is_major
      FROM breaches b
      JOIN whales w ON w.address = b.whale_address
      ${majorOnly ? "WHERE b.is_major = true" : ""}
      ORDER BY b.timestamp DESC
      LIMIT $1
    `,
      [limit]
    );

    return NextResponse.json({
      breaches: result.rows,
      count: result.rows.length,
    });
  } catch (error) {
    console.error("Failed to fetch breaches:", error);
    return NextResponse.json(
      { error: "Failed to fetch breaches" },
      { status: 500 }
    );
  }
}
