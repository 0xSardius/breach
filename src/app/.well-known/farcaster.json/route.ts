import { NextResponse } from "next/server";

export async function GET() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://breach.money";

  const manifest = {
    accountAssociation: {
      header: process.env.FARCASTER_HEADER!,
      payload: process.env.FARCASTER_PAYLOAD!,
      signature: process.env.FARCASTER_SIGNATURE!,
    },
    frame: {
      version: "1",
      name: "Breach",
      iconUrl: `${appUrl}/icon.png`,
      homeUrl: appUrl,
      splashImageUrl: `${appUrl}/splash.png`,
      splashBackgroundColor: "#0f172a",
      webhookUrl: `${appUrl}/api/webhook`,
      subtitle: "Surface the smart money",
      description:
        "Track Polymarket whales. Get alerts when they breach. Copy trade with one tap.",
      primaryCategory: "finance",
      tags: ["polymarket", "whales", "trading", "predictions"],
    },
  };

  return NextResponse.json(manifest);
}
