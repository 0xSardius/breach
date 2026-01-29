import { db } from "@/lib/db";

interface Breach {
  id: number;
  whale_address: string;
  username: string;
  market_title: string;
  market_slug: string;
  side: string;
  outcome: string;
  usd_amount: number;
  price: number;
  timestamp: Date;
  ai_context: string | null;
}

async function getRecentBreaches(): Promise<Breach[]> {
  try {
    const result = await db.query<Breach>(`
      SELECT b.id, b.whale_address, w.username, b.market_title, b.market_slug,
             b.side, b.outcome, b.usd_amount, b.price, b.timestamp, b.ai_context
      FROM breaches b
      JOIN whales w ON w.address = b.whale_address
      WHERE b.is_major = true
      ORDER BY b.timestamp DESC
      LIMIT 20
    `);
    return result.rows;
  } catch {
    // DB not connected yet - return empty
    return [];
  }
}

export default async function Home() {
  const breaches = await getRecentBreaches();

  return (
    <div className="min-h-screen bg-[#0f172a]">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🐋</span>
            <div>
              <h1 className="text-xl font-bold text-white">Breach</h1>
              <p className="text-sm text-[#38bdf8]">Surface the smart money</p>
            </div>
          </div>
          <nav className="flex gap-4">
            <a href="/settings" className="text-sm text-white/70 hover:text-white">
              Settings
            </a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white">Recent Breaches</h2>
          <p className="text-white/60">Large trades from top 100 Polymarket whales</p>
        </div>

        {breaches.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-white/5 p-12 text-center">
            <span className="mb-4 block text-5xl">🌊</span>
            <h3 className="mb-2 text-xl font-semibold text-white">No breaches yet</h3>
            <p className="text-white/60">
              Waiting for whales to surface. Check back soon or configure alerts in settings.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {breaches.map((breach) => (
              <BreachCard key={breach.id} breach={breach} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function BreachCard({ breach }: { breach: Breach }) {
  const isBuy = breach.side === "BUY";
  const formattedAmount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(breach.usd_amount);

  const timeAgo = getTimeAgo(new Date(breach.timestamp));

  return (
    <a
      href={`/whale/${breach.whale_address}`}
      className="block rounded-lg border border-white/10 bg-white/5 p-6 transition hover:border-[#38bdf8]/50 hover:bg-white/10"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            <span className="font-semibold text-white">{breach.username || "Anon"}</span>
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${
                isBuy ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
              }`}
            >
              {breach.side} {breach.outcome}
            </span>
          </div>
          <p className="mb-2 text-white/80">{breach.market_title}</p>
          {breach.ai_context && (
            <p className="text-sm text-[#38bdf8]/80 italic">{breach.ai_context}</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-[#f59e0b]">{formattedAmount}</p>
          <p className="text-sm text-white/50">@ {(breach.price * 100).toFixed(0)}¢</p>
          <p className="text-xs text-white/40">{timeAgo}</p>
        </div>
      </div>
    </a>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
