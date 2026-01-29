import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const result = await db.query(`
      SELECT address, username, total_pnl, total_volume, win_rate, rank, last_updated
      FROM whales
      ORDER BY rank ASC
      LIMIT 100
    `);

    return NextResponse.json({
      whales: result.rows,
      count: result.rows.length,
    });
  } catch (error) {
    console.error("Failed to fetch whales:", error);
    return NextResponse.json(
      { error: "Failed to fetch whales" },
      { status: 500 }
    );
  }
}
