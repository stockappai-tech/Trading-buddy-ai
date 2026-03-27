"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, TrendingUp, TrendingDown } from "lucide-react";

import { cn } from "@/lib/utils";

type OpenTrade = {
  id: string;
  ticker: string;
  side: "long" | "short";
  status: "planned" | "open" | "closed" | "canceled";
  strategy: string | null;
  actualEntry: number | null;
  plannedEntry: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  currentEmotion: string | null;
  sharesFilled: number | null;
};

type QuoteData = {
  symbol: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
};

type BrokerConfigStatus = {
  enabled: boolean;
  hasApiKey: boolean;
  syncIntervalMs: number;
};

const DEFAULT_USER_ID = "user_123";
const QUOTE_POLL_MS = 15_000; // refresh prices every 15s

function formatPrice(value: number | null) {
  return value === null ? "--" : `$${value.toFixed(2)}`;
}

function formatPnl(value: number) {
  const sign = value >= 0 ? "+" : "";
  return `${sign}$${value.toFixed(2)}`;
}

function formatPercent(value: number) {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function OpenTradesContext() {
  const [trades, setTrades] = useState<OpenTrade[]>([]);
  const [quotes, setQuotes] = useState<Record<string, QuoteData>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isClosingTradeId, setIsClosingTradeId] = useState<string | null>(null);
  const [isSyncingBroker, setIsSyncingBroker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brokerEnabled, setBrokerEnabled] = useState(false);
  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const quoteIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tradesRef = useRef<OpenTrade[]>(trades);
  tradesRef.current = trades;

  // Fetch live quotes for all open trade tickers
  const fetchQuotes = useCallback(async (tradeList?: OpenTrade[]) => {
    const list = tradeList ?? tradesRef.current;
    if (list.length === 0) return;

    const symbols = [...new Set(list.map((t) => t.ticker))].join(",");
    try {
      const res = await fetch(`/api/quotes?symbols=${symbols}`);
      if (res.ok) {
        const data = await res.json();
        setQuotes(data);
      }
    } catch {
      // Quote fetch non-critical
    }
  }, []);

  const loadTrades = useCallback(async (showLoading = false) => {
    try {
      if (showLoading) setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/trades?userId=${DEFAULT_USER_ID}&status=open`, {
        cache: "no-store",
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error ?? "Failed to fetch open trades");
      }

      const nextTrades = Array.isArray(payload?.data)
        ? (payload.data as OpenTrade[])
        : Array.isArray(payload)
          ? (payload as OpenTrade[])
          : [];

      setTrades(nextTrades);
      return nextTrades;
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Failed to fetch open trades"
      );
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Check broker config and set up auto-sync + quote polling
  useEffect(() => {
    let isMounted = true;

    async function init() {
      const loaded = await loadTrades(true);

      // Start quote polling immediately
      if (loaded.length > 0) {
        await fetchQuotes(loaded);
      }

      quoteIntervalRef.current = setInterval(() => {
        void fetchQuotes();
      }, QUOTE_POLL_MS);

      try {
        const res = await fetch("/api/broker/config");
        const cfg = (await res.json()) as BrokerConfigStatus;

        if (isMounted && cfg.enabled && cfg.hasApiKey) {
          setBrokerEnabled(true);

          const interval = Math.max(cfg.syncIntervalMs || 30_000, 10_000);

          syncIntervalRef.current = setInterval(async () => {
            try {
              await fetch("/api/broker/sync", { method: "POST" });
              await loadTrades();
            } catch { /* silent */ }
          }, interval);
        }
      } catch { /* broker config not critical */ }
    }

    void init();

    const handleFocus = () => {
      void loadTrades();
      void fetchQuotes();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      isMounted = false;
      window.removeEventListener("focus", handleFocus);
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
      if (quoteIntervalRef.current) clearInterval(quoteIntervalRef.current);
    };
  }, [loadTrades, fetchQuotes]);

  async function handleManualSync() {
    try {
      setIsSyncingBroker(true);
      setError(null);
      await fetch("/api/broker/sync", { method: "POST" });
      await loadTrades();
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : "Sync failed");
    } finally {
      setIsSyncingBroker(false);
    }
  }

  async function handleCloseTrade(tradeId: string) {
    try {
      setIsClosingTradeId(tradeId);
      setError(null);

      const trade = trades.find((t) => t.id === tradeId);
      if (!trade) return;

      const entry = trade.actualEntry ?? trade.plannedEntry;
      const quote = quotes[trade.ticker];
      const exitPrice = quote?.price ?? entry;
      const shares = trade.sharesFilled ?? 1;

      // Calculate realized P&L
      let realizedPnl: number | null = null;
      if (entry != null && exitPrice != null) {
        const diff = trade.side === "long" ? exitPrice - entry : entry - exitPrice;
        realizedPnl = Math.round(diff * shares * 100) / 100;
      }

      // 1. Close the trade
      const response = await fetch(`/api/trades/${tradeId}/close`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: DEFAULT_USER_ID,
          closedAt: new Date().toISOString(),
          averageExitPrice: exitPrice,
          realizedPnl,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error?.message ?? payload?.error ?? "Failed to close trade");
      }

      // 2. Save a history session for the closed trade
      try {
        const pnlStr = realizedPnl != null ? `$${realizedPnl.toFixed(2)}` : "N/A";
        const entryStr = entry != null ? `$${entry.toFixed(2)}` : "N/A";
        const exitStr = exitPrice != null ? `$${exitPrice.toFixed(2)}` : "N/A";

        await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: DEFAULT_USER_ID,
            transcript: `Closed ${trade.side} position on ${trade.ticker}. Entry: ${entryStr}, Exit: ${exitStr}, P&L: ${pnlStr}`,
            summary: `Closed ${trade.ticker} ${trade.side} — P&L: ${pnlStr}`,
            overallEmotion: trade.currentEmotion || undefined,
            totalPnl: realizedPnl,
            extractedData: {
              ticker: trade.ticker,
              side: trade.side,
              entry: entryStr,
              exit: exitStr,
              strategy: trade.strategy || undefined,
            },
            conclusions: realizedPnl != null
              ? [
                  realizedPnl >= 0
                    ? `Profitable trade on ${trade.ticker}: +$${realizedPnl.toFixed(2)}`
                    : `Loss on ${trade.ticker}: -$${Math.abs(realizedPnl).toFixed(2)}`,
                ]
              : [],
          }),
        });
      } catch {
        // Session save is best-effort — trade is already closed
      }

      setTrades((current) => current.filter((t) => t.id !== tradeId));
    } catch (closeError) {
      setError(closeError instanceof Error ? closeError.message : "Failed to close trade");
    } finally {
      setIsClosingTradeId(null);
    }
  }

  return (
    <section className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">Recent trade context</h2>
          <p className="text-sm text-muted">
            {brokerEnabled
              ? "Synced from Alpaca. Positions update automatically."
              : "Open trades stay here for reference. Closing one removes it from this list."}
          </p>
        </div>

        {brokerEnabled ? (
          <button
            type="button"
            onClick={() => void handleManualSync()}
            disabled={isSyncingBroker}
            title="Sync from broker"
            className="rounded-2xl border border-accent/30 bg-accent/10 p-2 text-accent transition-opacity hover:opacity-80 disabled:opacity-50"
          >
            <RefreshCw className={cn("h-4 w-4", isSyncingBroker && "animate-spin")} />
          </button>
        ) : null}
      </div>

      {error ? (
        <div className="mt-4 rounded-2xl border border-chartNegative/30 bg-chartNegative/10 px-4 py-3 text-sm text-chartNegative">
          {error}
        </div>
      ) : null}

      <div className="mt-6 space-y-3">
        {isLoading ? (
          <div className="rounded-2xl border border-border bg-panelElevated p-4 text-sm text-muted">
            Loading open trades...
          </div>
        ) : null}

        {!isLoading && trades.length === 0 ? (
          <div className="rounded-2xl border border-border bg-panelElevated p-4 text-sm text-muted">
            No open trades right now.
          </div>
        ) : null}

        {!isLoading
          ? trades.map((trade) => {
              const entry = trade.actualEntry ?? trade.plannedEntry;
              const isClosing = isClosingTradeId === trade.id;
              const quote = quotes[trade.ticker];
              const currentPrice = quote?.price ?? null;
              const shares = trade.sharesFilled ?? 1;

              // Calculate unrealized P&L
              let unrealizedPnl: number | null = null;
              let unrealizedPct: number | null = null;
              if (entry != null && currentPrice != null) {
                const diff = trade.side === "long" ? currentPrice - entry : entry - currentPrice;
                unrealizedPnl = Math.round(diff * shares * 100) / 100;
                unrealizedPct = entry !== 0 ? Math.round((diff / entry) * 10000) / 100 : null;
              }

              const isPositive = unrealizedPnl != null && unrealizedPnl >= 0;

              return (
                <article
                  key={trade.id}
                  className="rounded-2xl border border-border bg-panelElevated p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-foreground">
                        {trade.ticker}
                        <span className="ml-2 text-sm font-normal uppercase text-muted">
                          {trade.side}
                        </span>
                      </p>
                      <p className="text-sm text-muted">
                        {trade.strategy || "Trade captured from journal"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {unrealizedPnl != null ? (
                        <div className={cn(
                          "flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 font-mono text-sm font-semibold",
                          isPositive
                            ? "border-chartPositive/30 bg-chartPositive/10 text-chartPositive"
                            : "border-chartNegative/30 bg-chartNegative/10 text-chartNegative"
                        )}>
                          {isPositive ? (
                            <TrendingUp className="h-3.5 w-3.5" />
                          ) : (
                            <TrendingDown className="h-3.5 w-3.5" />
                          )}
                          <span>{formatPnl(unrealizedPnl)}</span>
                          {unrealizedPct != null && (
                            <span className="text-xs opacity-70">({formatPercent(unrealizedPct)})</span>
                          )}
                        </div>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => void handleCloseTrade(trade.id)}
                        disabled={isClosing}
                        className="rounded-2xl border border-chartNegative/30 bg-chartNegative/10 px-3 py-2 text-sm font-semibold text-chartNegative transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isClosing ? "Closing..." : "Close"}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm md:grid-cols-5">
                    <div>
                      <p className="text-muted">Entry</p>
                      <p className="mt-1 text-foreground">{formatPrice(entry)}</p>
                    </div>
                    <div>
                      <p className="text-muted">Current</p>
                      <p className={cn(
                        "mt-1 font-medium",
                        currentPrice == null
                          ? "text-muted"
                          : isPositive
                            ? "text-chartPositive"
                            : "text-chartNegative"
                      )}>
                        {currentPrice != null ? formatPrice(currentPrice) : "Loading..."}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted">Stop</p>
                      <p className="mt-1 text-foreground">{formatPrice(trade.stopLoss)}</p>
                    </div>
                    <div>
                      <p className="text-muted">Target</p>
                      <p className="mt-1 text-foreground">{formatPrice(trade.takeProfit)}</p>
                    </div>
                    <div>
                      <p className="text-muted">Emotion</p>
                      <p className="mt-1 text-foreground">{trade.currentEmotion || "--"}</p>
                    </div>
                  </div>
                </article>
              );
            })
          : null}
      </div>
    </section>
  );
}