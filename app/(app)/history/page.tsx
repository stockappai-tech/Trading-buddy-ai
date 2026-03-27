"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Mic, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Header } from "@/components/layout/header";

interface Session {
  id: string;
  userId: string;
  date: string;
  transcript: string;
  extractedData: {
    trades?: Array<{
      ticker?: string;
      action?: string;
      price?: number;
      stopLoss?: number;
      takeProfit?: number;
    }>;
    emotions?: string[];
    notes?: string[];
  };
  summary: string;
  conclusions: string[];
  createdAt: string;
}

interface DayData {
  date: string;
  sessions: Session[];
}

type SessionsApiError = {
  error: string;
};

export default function HistoryPage() {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | '7d' | '30d' | '90d' | '180d' | '1y' | 'all'>('30d');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);

      try {
        const endDate = new Date();
        const startDate = new Date();

        switch (selectedPeriod) {
          case 'today':
            break;
          case '7d':
            startDate.setDate(endDate.getDate() - 7);
            break;
          case '30d':
            startDate.setDate(endDate.getDate() - 30);
            break;
          case '90d':
            startDate.setDate(endDate.getDate() - 90);
            break;
          case '180d':
            startDate.setDate(endDate.getDate() - 180);
            break;
          case '1y':
            startDate.setFullYear(endDate.getFullYear() - 1);
            break;
          case 'all':
            startDate.setFullYear(2020, 0, 1);
            break;
        }

        const response = await fetch(
          `/api/sessions?userId=user_123&startDate=${startDate.toISOString().split('T')[0]}&endDate=${endDate.toISOString().split('T')[0]}`
        );
        const historyData = (await response.json()) as DayData[] | SessionsApiError;

        if (!response.ok) {
          throw new Error(
            typeof historyData === 'object' && historyData && 'error' in historyData
              ? historyData.error
              : 'Failed to fetch history'
          );
        }

        if (!Array.isArray(historyData)) {
          throw new Error('History response was not an array.');
        }

        setData(historyData);
      } catch (error) {
        console.error("Failed to fetch history:", error);
        setData([]);
        setError(error instanceof Error ? error.message : 'Failed to fetch history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [refreshKey, selectedPeriod]);

  const getTradeIcon = (action?: string) => {
    switch (action?.toLowerCase()) {
      case 'long':
      case 'buy':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'short':
      case 'sell':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <Header
          eyebrow="History"
          title="Trade History"
          description="Review your past trading sessions and insights."
        />
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel animate-pulse">
              <div className="h-6 bg-muted rounded mb-4"></div>
              <div className="space-y-3">
                {[...Array(2)].map((_, j) => (
                  <div key={j} className="h-16 bg-muted rounded"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Header
        eyebrow="History"
        title="Trade History"
        description="Review your past trading sessions, transcripts, and AI insights."
      />

      {/* Period Selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'today' as const, label: 'Today' },
          { key: '7d' as const, label: '1W' },
          { key: '30d' as const, label: '30D' },
          { key: '90d' as const, label: '90D' },
          { key: '180d' as const, label: '180D' },
          { key: '1y' as const, label: '1Y' },
          { key: 'all' as const, label: 'All' },
        ].map((period) => (
          <button
            key={period.key}
            onClick={() => setSelectedPeriod(period.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedPeriod === period.key
                ? 'bg-accent text-accentForeground'
                : 'bg-panelElevated text-foreground hover:bg-accent/10'
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {/* History Content */}
      <div className="space-y-6">
        {error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-8 shadow-panel text-center">
            <Mic className="mx-auto mb-4 h-12 w-12 text-red-300" />
            <h3 className="mb-2 text-lg font-semibold text-foreground">Unable to load history</h3>
            <p className="mb-4 text-red-200">{error}</p>
            <button
              onClick={() => setRefreshKey((current) => current + 1)}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-accentForeground hover:bg-accent/90 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-3xl border border-border bg-panelElevated p-8 shadow-panel text-center">
            <Mic className="h-12 w-12 text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No sessions found</h3>
            <p className="text-muted mb-4">
              You haven&apos;t completed any live sessions in the selected time period yet.
            </p>
            <Link
              href="/live-session"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-accentForeground hover:bg-accent/90 transition-colors"
            >
              <Mic className="h-4 w-4" />
              Start Your First Session
            </Link>
          </div>
        ) : (
          data.map((dayData) => (
            <div key={dayData.date} className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
              <div className="flex items-center gap-3 mb-4">
                <Calendar className="h-5 w-5 text-accent" />
                <h3 className="text-lg font-semibold text-foreground">
                  {formatDate(dayData.date)}
                </h3>
                <span className="text-sm text-muted">
                  {dayData.sessions.length} session{dayData.sessions.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-4">
                {dayData.sessions.map((session) => (
                  <Link
                    key={session.id}
                    href={`/history/${session.id}`}
                    className="block rounded-2xl border border-border bg-background/50 p-4 hover:bg-accent/5 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2 text-sm text-muted">
                        <Clock className="h-4 w-4" />
                        {new Date(session.createdAt).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        {session.extractedData.trades?.map((trade, index) => (
                          <div key={index} className="flex items-center gap-1 text-xs">
                            {getTradeIcon(trade.action)}
                            <span className="font-medium">{trade.ticker}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-foreground line-clamp-2 mb-2">
                      {session.summary || 'Session completed'}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-muted">
                      <span>{session.conclusions.length} insights</span>
                      <span>{session.extractedData.emotions?.length || 0} emotions logged</span>
                      <span>{session.extractedData.trades?.length || 0} trades</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}