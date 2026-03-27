import { NextRequest, NextResponse } from "next/server";
import { mockNews } from "@/lib/mock-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type FinnhubNewsItem = {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
};

type NewsItem = {
  id: string;
  ticker: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  timestamp: string;
  sentiment: "positive" | "negative" | "neutral";
  image?: string;
};

// In-memory cache per ticker
const newsCache: Record<string, { items: NewsItem[]; ts: number }> = {};
const CACHE_TTL_MS = 60_000; // 1 minute

function guessSentiment(headline: string, summary: string): "positive" | "negative" | "neutral" {
  const text = `${headline} ${summary}`.toLowerCase();
  const positive = ["surge", "jump", "rally", "gain", "beat", "record", "up", "bullish", "grow", "profit", "strong", "boost", "positive", "upgrade"];
  const negative = ["drop", "fall", "crash", "decline", "miss", "loss", "down", "bearish", "cut", "weak", "sell", "negative", "downgrade", "slump", "plunge"];

  let score = 0;
  for (const w of positive) if (text.includes(w)) score++;
  for (const w of negative) if (text.includes(w)) score--;

  if (score > 0) return "positive";
  if (score < 0) return "negative";
  return "neutral";
}

// Map tickers to company names / keywords for relevance filtering
const tickerKeywords: Record<string, string[]> = {
  AAPL: ["apple", "iphone", "ipad", "mac", "ios"],
  TSLA: ["tesla", "elon musk", "cybertruck", "model 3", "model y", "ev maker"],
  NVDA: ["nvidia", "geforce", "rtx", "gpu", "cuda", "jensen huang"],
  AMD: ["amd", "advanced micro", "ryzen", "radeon", "lisa su"],
  MSFT: ["microsoft", "azure", "windows", "xbox", "copilot"],
  GOOG: ["google", "alphabet", "youtube", "android", "gemini"],
  GOOGL: ["google", "alphabet", "youtube", "android", "gemini"],
  AMZN: ["amazon", "aws", "prime", "alexa"],
  META: ["meta", "facebook", "instagram", "whatsapp", "zuckerberg"],
  SPY: ["s&p 500", "s&p500", "sp500", "spy"],
  QQQ: ["nasdaq", "qqq", "nasdaq-100", "nasdaq 100"],
};

function isRelevantToTicker(ticker: string, headline: string, summary: string): boolean {
  const text = `${headline} ${summary}`.toLowerCase();

  // Always match if the ticker symbol itself appears
  if (text.includes(ticker.toLowerCase())) return true;

  // Check known company keywords
  const keywords = tickerKeywords[ticker];
  if (keywords) {
    return keywords.some((kw) => text.includes(kw));
  }

  // For unknown tickers, just check if the ticker appears
  return false;
}

async function fetchFinnhubNews(ticker: string): Promise<NewsItem[]> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) return [];

  const now = Date.now();
  const cached = newsCache[ticker];
  if (cached && now - cached.ts < CACHE_TTL_MS) {
    return cached.items;
  }

  const today = new Date();
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const from = weekAgo.toISOString().split("T")[0];
  const to = today.toISOString().split("T")[0];

  const url = `https://finnhub.io/api/v1/company-news?symbol=${encodeURIComponent(ticker)}&from=${from}&to=${to}&token=${key}`;
  const res = await fetch(url, { cache: "no-store" });

  if (!res.ok) return [];

  const data = (await res.json()) as FinnhubNewsItem[];
  if (!Array.isArray(data)) return [];

  // Filter to only articles that actually mention this ticker/company
  const relevant = data.filter((item) =>
    isRelevantToTicker(ticker, item.headline, item.summary)
  );

  const items: NewsItem[] = relevant.slice(0, 10).map((item) => {
    // Finnhub redirect URLs are broken — build a Google News search URL instead
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(item.headline)}&tbm=nws`;

    return {
      id: `finnhub_${item.id}`,
      ticker,
      headline: item.headline,
      summary: item.summary.slice(0, 300),
      source: item.source,
      url: searchUrl,
      timestamp: new Date(item.datetime * 1000).toISOString(),
      sentiment: guessSentiment(item.headline, item.summary),
      image: item.image || undefined,
    };
  });

  newsCache[ticker] = { items, ts: now };
  return items;
}

export async function GET(req: NextRequest) {
  const tickers = req.nextUrl.searchParams.get("tickers");

  if (!tickers) {
    return NextResponse.json(
      { error: "tickers query param required" },
      { status: 400 }
    );
  }

  const tickerList = tickers
    .split(",")
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  if (tickerList.length === 0) {
    return NextResponse.json([]);
  }

  // Check if we have Finnhub key
  if (!process.env.FINNHUB_API_KEY) {
    // Try Gemini fallback
    if (process.env.GEMINI_API_KEY) {
      try {
        const { getWatchlistNews } = await import("@/lib/ai/geminiService");
        const forceRefresh = req.nextUrl.searchParams.get("fresh") === "1";
        const news = await getWatchlistNews(tickerList, { forceRefresh });
        return NextResponse.json(news, {
          headers: { "Cache-Control": "no-store" },
        });
      } catch (error) {
        // Fall through to mock data
      }
    }

    // Use mock data as fallback
    const filteredNews = mockNews.filter(item => 
      tickerList.includes(item.ticker)
    );
    return NextResponse.json(filteredNews, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const results = await Promise.allSettled(
      tickerList.map((ticker) => fetchFinnhubNews(ticker))
    );

    const allNews: NewsItem[] = [];
    for (const result of results) {
      if (result.status === "fulfilled") {
        allNews.push(...result.value);
      }
    }

    // If no news from Finnhub, fall back to mock data
    if (allNews.length === 0) {
      const filteredNews = mockNews.filter(item => 
        tickerList.includes(item.ticker)
      );
      return NextResponse.json(filteredNews, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    // Sort by newest first
    allNews.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return NextResponse.json(allNews, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    // Fall back to mock data on error
    const filteredNews = mockNews.filter(item => 
      tickerList.includes(item.ticker)
    );
    return NextResponse.json(filteredNews, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
