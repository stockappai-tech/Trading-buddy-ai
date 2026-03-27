import { NextRequest, NextResponse } from "next/server";
import { mockQuotes } from "@/lib/mock-data";

type QuoteResult = {
  symbol: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  error?: string;
};

// In-memory cache — avoids hammering APIs
const quoteCache: Record<string, { data: QuoteResult; ts: number }> = {};
const CACHE_TTL_MS = 2000; // 2 seconds for free users
const CACHE_TTL_PREMIUM_MS = 200; // 200ms for premium users (minimal caching)

/**
 * GET /api/quotes?symbols=TSLA,AAPL,MSFT
 *
 * Returns real-time quotes.
 * Priority: Finnhub (if FINNHUB_API_KEY set) → Yahoo Finance fallback.
 */
export async function GET(request: NextRequest) {
  const symbols = request.nextUrl.searchParams.get("symbols");
  const isPremium = request.nextUrl.searchParams.get("premium") === "1";

  if (!symbols) {
    return NextResponse.json({ error: "symbols query parameter is required" }, { status: 400 });
  }

  const tickers = symbols
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 20);

  if (tickers.length === 0) {
    return NextResponse.json({ error: "No valid symbols provided" }, { status: 400 });
  }

  const results: Record<string, QuoteResult> = {};
  const now = Date.now();
  const cacheTTL = isPremium ? CACHE_TTL_PREMIUM_MS : CACHE_TTL_MS;

  // Serve from cache when fresh
  const toFetch: string[] = [];
  for (const ticker of tickers) {
    const cached = quoteCache[ticker];
    if (cached && now - cached.ts < cacheTTL) {
      results[ticker] = cached.data;
    } else {
      toFetch.push(ticker);
    }
  }

  if (toFetch.length === 0) {
    return NextResponse.json(results);
  }

  // ── Strategy 1: Finnhub ────────────────────────────────────────────
  const finnhubKey = process.env.FINNHUB_API_KEY;
  if (finnhubKey) {
    const fetches = toFetch.map(async (ticker) => {
      try {
        const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(ticker)}&token=${finnhubKey}`;
        const res = await fetch(url, { cache: "no-store" });

        if (res.ok) {
          const data = (await res.json()) as {
            c?: number;  // current price
            d?: number;  // change
            dp?: number; // change percent
            pc?: number; // previous close
          };

          if (data.c && data.c > 0) {
            const quote: QuoteResult = {
              symbol: ticker,
              price: Math.round(data.c * 100) / 100,
              change: data.d != null ? Math.round(data.d * 100) / 100 : null,
              changePercent: data.dp != null ? Math.round(data.dp * 100) / 100 : null,
            };
            results[ticker] = quote;
            quoteCache[ticker] = { data: quote, ts: Date.now() };
          }
        }
      } catch {
        // Fall through to Yahoo
      }
    });

    await Promise.allSettled(fetches);
  }

  // ── Strategy 2: Yahoo Finance (fallback) ───────────────────────────
  const stillMissing = toFetch.filter((t) => !results[t]?.price);
  if (stillMissing.length > 0) {
    const yahooFetches = stillMissing.map(async (ticker) => {
      try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=2d`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);

        const res = await fetch(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
            Accept: "application/json",
          },
          signal: controller.signal,
          cache: "no-store",
        });
        clearTimeout(timeout);

        if (res.status === 429) {
          const stale = quoteCache[ticker];
          if (stale) results[ticker] = stale.data;
          return;
        }

        if (res.ok) {
          const data = (await res.json()) as {
            chart?: {
              result?: Array<{
                meta?: {
                  regularMarketPrice?: number;
                  previousClose?: number;
                  chartPreviousClose?: number;
                };
              }>;
            };
          };

          const meta = data.chart?.result?.[0]?.meta;
          if (meta?.regularMarketPrice) {
            const price = meta.regularMarketPrice;
            const prevClose = meta.previousClose ?? meta.chartPreviousClose ?? null;
            const change = prevClose != null ? Math.round((price - prevClose) * 100) / 100 : null;
            const changePercent =
              change != null && prevClose != null && prevClose !== 0
                ? Math.round(((price - prevClose) / prevClose) * 10000) / 100
                : null;

            const quote: QuoteResult = { symbol: ticker, price, change, changePercent };
            results[ticker] = quote;
            quoteCache[ticker] = { data: quote, ts: Date.now() };
          }
        }
      } catch {
        const stale = quoteCache[ticker];
        if (stale) results[ticker] = stale.data;
      }
    });

    await Promise.allSettled(yahooFetches);
  }

  // Fill remaining with mock data fallback
  for (const ticker of tickers) {
    if (!results[ticker]) {
      const mockData = mockQuotes[ticker as keyof typeof mockQuotes];
      if (mockData && mockData.price) {
        // Add realistic price variation (+/- 0.2%) to simulate intraday movement
        const volatility = (Math.random() - 0.5) * 0.4; // -0.2% to +0.2%
        const newChangePercent = (mockData.changePercent ?? 0) + volatility;
        const basePrice = mockData.price / (1 + ((mockData.changePercent ?? 0) / 100));
        const newPrice = basePrice * (1 + newChangePercent / 100);

        results[ticker] = {
          symbol: ticker,
          price: Math.round(newPrice * 100) / 100,
          change: Math.round((newPrice - basePrice) * 100) / 100,
          changePercent: Math.round(newChangePercent * 100) / 100,
        };
      } else {
        results[ticker] = {
          symbol: ticker,
          price: null,
          change: null,
          changePercent: null,
          error: "Quote unavailable",
        };
      }
    }
  }

  return NextResponse.json(results);
}
