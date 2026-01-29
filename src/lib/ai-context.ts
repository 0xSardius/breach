import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

interface WhaleInfo {
  username: string;
  winRate: number;
  totalPnl: number;
}

interface TradeInfo {
  market: string;
  side: string;
  outcome: string;
  price: number;
  usdAmount: number;
}

interface HistoricalTrade {
  market: string;
  outcome: string;
  pnl: number;
}

export async function generateTradeContext(
  whale: WhaleInfo,
  trade: TradeInfo,
  historicalTrades: HistoricalTrade[]
): Promise<string> {
  const prompt = `You are a prediction market analyst for Breach, a whale tracking app. Generate a 1-2 sentence insight about this trade.

Whale: ${whale.username}
Win Rate: ${(whale.winRate * 100).toFixed(1)}%
Total PnL: $${whale.totalPnl.toLocaleString()}

Trade:
- Market: ${trade.market}
- Position: ${trade.side} ${trade.outcome} at ${(trade.price * 100).toFixed(0)}¢
- Size: $${trade.usdAmount.toLocaleString()}

${
  historicalTrades.length > 0
    ? `Recent History:\n${historicalTrades
        .slice(0, 3)
        .map((t) => `- ${t.market}: ${t.pnl > 0 ? "Won" : "Lost"} $${Math.abs(t.pnl).toLocaleString()}`)
        .join("\n")}`
    : ""
}

Provide a brief, actionable insight. Be specific and data-driven. No fluff.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 100,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.content[0];
  return content.type === "text" ? content.text : "";
}
