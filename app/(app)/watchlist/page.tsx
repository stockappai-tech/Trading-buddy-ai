"use client";

import {
  Star,
  TrendingUp,
  TrendingDown,
  Search,
  RefreshCw,
  Loader2,
  X,
  Newspaper,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/lib/hooks/useSubscription";

const QUOTE_REFRESH_INTERVAL_MS = 3000; // Update prices every 3 seconds for free users
const QUOTE_REFRESH_INTERVAL_PREMIUM_MS = 1000; // Update every 1 second for premium users
const NEWS_REFRESH_INTERVAL_MS = 45_000; // Update news every 45 seconds

interface TickerData {
  ticker: string;
  currentPrice: string;
  dailyGain: string;
  headline?: string;
  headlineUrl?: string;
  sentiment?: string;
}

interface NewsItem {
  headline: string;
  summary: string;
  ticker: string;
  sentiment: string;
  time: string;
  publishTime?: string;
  timestamp?: string;
  currentPrice?: string;
  dailyGain?: string;
  url?: string;
  source?: string;
}

const DEFAULT_TICKERS = ["AAPL", "TSLA", "NVDA", "SPY", "QQQ"];

const sentimentColors: Record<string, string> = {
  Bullish: "bg-green-500/10 text-green-400 border-green-500/20",
  Bearish: "bg-red-500/10 text-red-400 border-red-500/20",
  Neutral: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

function loadWatchlist(): string[] {
  if (typeof window === "undefined") return DEFAULT_TICKERS;
  try {
    const stored = localStorage.getItem("watchlist");
    return stored ? JSON.parse(stored) : DEFAULT_TICKERS;
  } catch {
    return DEFAULT_TICKERS;
  }
}

function saveWatchlist(tickers: string[]) {
  localStorage.setItem("watchlist", JSON.stringify(tickers));
}

function getNewsCountForTicker(news: NewsItem[], ticker: string) {
  return news.filter((item) => item.ticker?.toUpperCase() === ticker).length;
}

function getLatestTimeForTicker(news: NewsItem[], ticker: string) {
  return news.find((item) => item.ticker?.toUpperCase() === ticker)?.time || "No update";
}

export default function WatchlistPage() {
  const [tickers, setTickers] = useState<string[]>(DEFAULT_TICKERS);
  const [data, setData] = useState<Record<string, TickerData>>({});
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSentiment, setSelectedSentiment] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [newsError, setNewsError] = useState<string | null>(null);
  const { features, tier } = useSubscription();
  const isPremium = tier !== "free";

  useEffect(() => {
    setTickers(loadWatchlist());
  }, []);

  const fetchQuotes = useCallback(async (options?: { forceRefresh?: boolean }) => {
    if (tickers.length === 0) {
      setData({});
      return;
    }

    try {
      const params = new URLSearchParams({ symbols: tickers.join(",") });
      if (options?.forceRefresh) {
        params.set("fresh", "1");
      }
      // Pass premium flag for real-time data bypass
      if (isPremium) {
        params.set("premium", "1");
      }

      const quotesRes = await fetch(`/api/quotes?${params.toString()}`, { cache: "no-store" });
      let quotesMap: Record<string, { price: number | null; change: number | null; changePercent: number | null }> = {};
      if (quotesRes.ok) {
        quotesMap = await quotesRes.json();
      }

      // Update only the price/change data without losing headline/sentiment
      setData((prevData) => {
        const map: Record<string, TickerData> = { ...prevData };
        for (const t of tickers) {
          const quote = quotesMap[t];
          const price = quote?.price;
          const changePct = quote?.changePercent;
          
          map[t] = {
            ...prevData[t],
            currentPrice: price != null ? `$${price.toFixed(2)}` : "—",
            dailyGain: changePct != null ? `${changePct >= 0 ? "+" : ""}${changePct.toFixed(2)}%` : "—",
          };
        }
        return map;
      });
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }));
    } catch (error) {
      // Silent fail for quotes to avoid disrupting UI
    }
  }, [tickers, isPremium]);

  const fetchNews = useCallback(async (options?: { forceRefresh?: boolean }) => {
    if (tickers.length === 0) {
      setNews([]);
      setNewsError(null);
      return;
    }

    try {
      const params = new URLSearchParams({ tickers: tickers.join(",") });
      if (options?.forceRefresh) {
        params.set("fresh", "1");
      }

      const newsRes = await fetch(`/api/news?${params.toString()}`, { cache: "no-store" });

      if (!newsRes.ok) {
        const payload = (await newsRes.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Failed to fetch");
      }
      const rawNewsItems: NewsItem[] = await newsRes.json();

      // Normalize sentiment
      const sentimentMap: Record<string, string> = {
        positive: "Bullish",
        negative: "Bearish",
        neutral: "Neutral",
        bullish: "Bullish",
        bearish: "Bearish",
      };

      const newsItems = rawNewsItems.map((item) => ({
        ...item,
        sentiment: sentimentMap[item.sentiment?.toLowerCase()] || item.sentiment || "Neutral",
        time: item.time || (item.timestamp
          ? new Date(item.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
          : "Recent"),
      }));

      // Update tickers with headline/sentiment data
      setData((prevData) => {
        const map: Record<string, TickerData> = { ...prevData };
        for (const t of tickers) {
          const tickerNews = newsItems.find((n) => n.ticker?.toUpperCase() === t);
          if (!map[t]) {
            map[t] = {
              ticker: t,
              currentPrice: "—",
              dailyGain: "—",
            };
          }
          map[t].headline = tickerNews?.headline;
          map[t].headlineUrl = tickerNews?.url;
          map[t].sentiment = tickerNews?.sentiment;
        }
        return map;
      });

      setNews(Array.isArray(newsItems) ? newsItems : []);
      setNewsError(null);
    } catch (error) {
      setNewsError(error instanceof Error ? error.message : "Failed to fetch news");
    }
  }, [tickers]);

  const fetchData = useCallback(async (options?: { forceRefresh?: boolean }) => {
    setLoading(true);
    try {
      await Promise.all([
        fetchQuotes(options),
        fetchNews(options),
      ]);
    } finally {
      setLoading(false);
    }
  }, [fetchQuotes, fetchNews]);

  useEffect(() => {
    fetchData({ forceRefresh: true });
  }, [fetchData]);

  // Real-time quotes update based on tier
  useEffect(() => {
    if (tickers.length === 0) return;

    const interval = features.quoteRefreshMs;
    const quoteIntervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchQuotes();
      }
    }, interval);

    return () => {
      window.clearInterval(quoteIntervalId);
    };
  }, [fetchQuotes, tickers.length, features.quoteRefreshMs]);

  // News update (every 45 seconds)
  useEffect(() => {
    if (tickers.length === 0) return;

    const newsIntervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchNews();
      }
    }, NEWS_REFRESH_INTERVAL_MS);

    return () => {
      window.clearInterval(newsIntervalId);
    };
  }, [fetchNews, tickers.length]);

  // Handle focus/visibility changes
  useEffect(() => {
    const handleFocus = () => {
      void fetchData({ forceRefresh: true });
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [fetchData]);

  const filteredTickers = tickers.filter((t) =>
    t.toLowerCase().includes(searchTerm.toLowerCase()) ||
    data[t]?.headline?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    data[t]?.sentiment?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredNews = news.filter((item) => {
    const matchesSearch =
      !searchTerm ||
      item.headline?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.ticker?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summary?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSentiment = !selectedSentiment || item.sentiment === selectedSentiment;
    return matchesSearch && matchesSentiment;
  }).sort((left, right) => {
    const leftTime = Date.parse(left.timestamp || "");
    const rightTime = Date.parse(right.timestamp || "");
    return (Number.isNaN(rightTime) ? 0 : rightTime) - (Number.isNaN(leftTime) ? 0 : leftTime);
  });

  const addTicker = () => {
    const t = searchTerm.trim().toUpperCase();
    if (t && !tickers.includes(t)) {
      const next = [...tickers, t];
      setTickers(next);
      saveWatchlist(next);
      setSearchTerm("");
    }
  };

  const removeTicker = (ticker: string) => {
    const next = tickers.filter((t) => t !== ticker);
    setTickers(next);
    saveWatchlist(next);
  };

  const gainIsPositive = (gain: string) => {
    return gain.startsWith("+") || (!gain.startsWith("-") && parseFloat(gain) > 0);
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500/20">
            <Star className="h-5 w-5 text-yellow-500" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">Watchlist &amp; News</h1>
            <p className="text-sm text-muted">Track your names first, then scan the latest AI-ranked news underneath.</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/pricing"
              className={cn(
                "h-10 px-4 rounded-lg border font-medium text-sm transition-all flex items-center gap-1.5",
                tier === "elite"
                  ? "border-yellow-500/50 bg-yellow-500/10 text-yellow-300 hover:bg-yellow-500/20"
                  : tier === "pro"
                    ? "border-accent/50 bg-accent/10 text-accent hover:bg-accent/20"
                    : "border-white/10 text-muted hover:border-white/20 hover:text-foreground"
              )}
              title={isPremium ? `${tier} plan active` : "Upgrade for real-time data"}
            >
              {tier === "elite" ? "👑 Elite" : tier === "pro" ? "⚡ Pro" : "Free"}
            </a>
            <button
              onClick={() => void fetchData({ forceRefresh: true })}
              disabled={loading}
              className="button-primary h-10 px-4 gap-2"
              title="Fetch the freshest Gemini news now"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              <span>Fresh now</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-3 md:flex-row md:gap-2">
        <div className="flex-1 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            placeholder="Search tickers, headlines, sentiment... or press Enter to add a ticker"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;

              const candidate = searchTerm.trim();
              const looksLikeTicker = /^[A-Za-z]{1,5}(\.[A-Za-z]{1,2})?$/.test(candidate);

              if (!looksLikeTicker) return;

              e.preventDefault();
              addTicker();
            }}
            className="flex-1 bg-transparent outline-none text-foreground placeholder-muted"
          />
        </div>
      </div>

      <p className="-mt-3 mb-6 text-xs text-muted">
        Type to filter this page. Press Enter on a ticker symbol like AAPL or TSLA to add it.
      </p>

      <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-accent/15 bg-accent/5 px-4 py-3 text-xs text-muted">
        <span>Live prices from Finnhub. {isPremium ? "Premium: updates every 1s. " : "Free: updates every 3s. "}News updates every 45 seconds and refreshes when you return to the tab.</span>
        <span>{lastUpdated ? `Updated ${lastUpdated}` : "Waiting for first update"}</span>
      </div>

      {newsError && (
        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
          <p className="text-sm font-medium text-red-300">News feed unavailable</p>
          <p className="mt-1 text-sm text-red-200">{newsError}</p>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedSentiment(null)}
          className={cn(
            "rounded-xl border px-4 py-2 text-sm font-medium transition-all",
            selectedSentiment === null
              ? "border-accent/20 bg-accent/10 text-accent"
              : "border-white/10 text-muted hover:border-white/20 hover:text-foreground"
          )}
        >
          All news
        </button>
        {["Bullish", "Bearish", "Neutral"].map((sentiment) => (
          <button
            key={sentiment}
            onClick={() =>
              setSelectedSentiment(selectedSentiment === sentiment ? null : sentiment)
            }
            className={cn(
              "rounded-xl border px-4 py-2 text-sm font-medium transition-all",
              selectedSentiment === sentiment
                ? sentimentColors[sentiment]
                : "border-white/10 text-muted hover:border-white/20 hover:text-foreground"
            )}
          >
            {sentiment}
          </button>
        ))}
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <div className="surface-card rounded-2xl border border-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Tickers</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{tickers.length}</p>
        </div>
        <div className="surface-card rounded-2xl border border-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">News items</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{news.length}</p>
        </div>
        <div className="surface-card rounded-2xl border border-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Filter</p>
          <p className="mt-2 text-sm font-medium text-foreground">
            {selectedSentiment ?? "All sentiment"}
          </p>
        </div>
      </div>

      {/* Loading Indicator */}
      {loading && Object.keys(data).length === 0 && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
          <span className="ml-3 text-sm text-muted">Fetching AI-powered market data…</span>
        </div>
      )}

      {!loading && (
        <>
          <section className="mb-10">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Your watchlist</h2>
                <p className="text-sm text-muted">Search matches tickers, sentiment, and the lead headline for each name.</p>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted">
                {filteredTickers.length} of {tickers.length}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredTickers.map((ticker) => {
                const info = data[ticker];
                const gain = info?.dailyGain || "—";
                const isPositive = gainIsPositive(gain);
                const newsCount = getNewsCountForTicker(news, ticker);
                const latestTime = getLatestTimeForTicker(news, ticker);

                return (
                  <div
                    key={ticker}
                    className="surface-card glass-highlight rounded-3xl border border-white/10 p-4 transition-all hover:border-white/20"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-mono text-lg font-semibold tracking-[0.18em] text-foreground">{ticker}</h3>
                          {info?.sentiment && (
                            <span
                              className={cn(
                                "rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em]",
                                info.sentiment === "Bullish"
                                  ? "border-green-500/20 bg-green-500/10 text-green-400"
                                  : info.sentiment === "Bearish"
                                    ? "border-red-500/20 bg-red-500/10 text-red-400"
                                    : "border-blue-500/20 bg-blue-500/10 text-blue-400"
                              )}
                            >
                              {info.sentiment}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted">
                          Live watch item
                        </p>
                      </div>
                      <button
                        onClick={() => removeTicker(ticker)}
                        className="rounded-xl p-2 text-muted transition-colors hover:bg-white/10 hover:text-red-400"
                        title="Remove from watchlist"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mb-4 grid grid-cols-[1fr_auto] items-end gap-3">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                          Last price
                        </p>
                        <p className="mt-1 text-3xl font-semibold text-foreground">{info?.currentPrice || "—"}</p>
                      </div>
                      <div
                        className={cn(
                          "rounded-2xl border px-3 py-2",
                          isPositive
                            ? "border-green-500/20 bg-green-500/10"
                            : "border-red-500/20 bg-red-500/10"
                        )}
                      >
                        {isPositive ? (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-500" />
                        )}
                        <span
                          className={cn(
                            "ml-2 text-sm font-semibold",
                            isPositive ? "text-green-500" : "text-red-500"
                          )}
                        >
                          {gain}
                        </span>
                      </div>
                    </div>

                    <div className="mb-4 grid grid-cols-3 gap-2">
                      <div className="rounded-2xl border border-white/10 bg-black/10 px-3 py-2">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                          News
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground">{newsCount}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/10 px-3 py-2">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                          Tone
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {info?.sentiment || "None"}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/10 px-3 py-2">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                          Update
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold text-foreground">
                          {latestTime}
                        </p>
                      </div>
                    </div>

                    {info?.headline ? (
                      <a
                        href={info.headlineUrl || `https://www.google.com/search?q=${encodeURIComponent(info.headline)}&tbm=nws`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 block rounded-2xl border border-white/10 bg-white/5 p-4 transition-all hover:border-accent/50 hover:bg-accent/5 cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-muted">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-3.5 w-3.5" />
                            Lead headline
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 opacity-50" />
                        </div>
                        <p className="line-clamp-3 text-sm leading-6 text-foreground hover:text-accent transition-colors">
                          {info.headline}
                        </p>
                      </a>
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted">
                          <Sparkles className="h-3.5 w-3.5" />
                          Lead headline
                        </div>
                        <p className="line-clamp-3 text-sm leading-6 text-muted">
                          No headline available yet for this ticker.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {filteredTickers.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                <Star className="mx-auto mb-4 h-12 w-12 text-muted opacity-50" />
                <h3 className="mb-2 font-semibold text-foreground">No watchlist matches</h3>
                <p className="text-sm text-muted">
                  Try a different search or add a new ticker to your list.
                </p>
              </div>
            )}
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Latest news</h2>
                <p className="text-sm text-muted">Filtered by your watchlist and any sentiment chip you select above.</p>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted">
                {filteredNews.length} items
              </div>
            </div>

            <div className="space-y-3">
              {filteredNews.map((item, idx) => (
                <a
                  key={`${item.ticker}-${idx}`}
                  href={item.url || "#"}
                  target={item.url ? "_blank" : undefined}
                  rel={item.url ? "noopener noreferrer" : undefined}
                  className="relative z-10 block rounded-2xl border border-white/10 bg-panelElevated/80 p-5 transition-all hover:border-accent/50 hover:bg-accent/5 cursor-pointer"
                >
                  <h3 className="mb-2 flex items-start gap-2 text-lg font-semibold text-foreground hover:text-accent transition-colors">
                    <span className="flex-1">{item.headline}</span>
                    {item.url && <ExternalLink className="mt-1 h-4 w-4 flex-shrink-0 text-muted opacity-50" />}
                  </h3>
                  <p className="mb-3 text-sm leading-6 text-muted">{item.summary}</p>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="pill-status border-accent/20 bg-accent/20 text-accent">
                      {item.ticker}
                    </span>
                    {item.sentiment && (
                      <span
                        className={cn(
                          "pill-status border",
                          sentimentColors[item.sentiment] ||
                            "border-white/10 bg-white/5 text-muted"
                        )}
                      >
                        {item.sentiment}
                      </span>
                    )}
                    {item.currentPrice && (
                      <span className="text-xs font-medium text-foreground">{item.currentPrice}</span>
                    )}
                    {item.dailyGain && (
                      <span
                        className={cn(
                          "text-xs font-medium",
                          item.dailyGain.startsWith("+") ||
                            (!item.dailyGain.startsWith("-") && parseFloat(item.dailyGain) > 0)
                            ? "text-green-400"
                            : "text-red-400"
                        )}
                      >
                        {item.dailyGain}
                      </span>
                    )}
                    {item.source && (
                      <span className="text-xs text-muted">
                        {item.source}
                      </span>
                    )}
                    {item.time && (
                      <span className="flex items-center gap-1 text-xs text-muted">
                        <Clock className="h-3 w-3" />
                        {item.time}
                      </span>
                    )}
                  </div>
                </a>
              ))}
            </div>

            {filteredNews.length === 0 && !newsError && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                <Newspaper className="mx-auto mb-4 h-12 w-12 text-muted opacity-50" />
                <h3 className="mb-2 font-semibold text-foreground">No news matches</h3>
                <p className="text-sm text-muted">
                  {news.length === 0
                    ? "Add tickers to your watchlist to see AI-powered news here."
                    : "Try a different search or clear the sentiment filter."}
                </p>
              </div>
            )}

            {news.length > 0 && (
              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="text-center text-xs text-muted">
                  Real-time prices via Finnhub. News fetched per ticker and sorted by newest. Auto-refreshes every 45 seconds.
                </p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
