"use client";

import { useEffect, useState } from "react";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { RecentTradesList } from "@/components/dashboard/recent-trades-list";
import { PerformanceChart } from "@/components/analytics/performance-chart";
import { AIInsights } from "@/components/analytics/ai-insights";
import { Header } from "@/components/layout/header";
import { mockTrades } from "@/lib/mock-data";

interface DashboardStats {
  totalTrades: number;
  netPnl: number;
  winRate: number;
}

interface PerformanceData {
  date: string;
  pnl: number;
  winRate: number;
  totalTrades: number;
}

interface AIInsight {
  id: string;
  date: string;
  conclusion: string;
  type: 'strength' | 'improvement' | 'pattern';
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // For now, using mock data until we have real user data
        // In a real app, you'd get the userId from authentication
        const mockUserId = "user_123";

        // Fetch today's stats
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

        // Mock API call - replace with real fetch when backend is ready
        const mockStats: DashboardStats = {
          totalTrades: 6,
          netPnl: 420,
          winRate: 60
        };

        // Mock performance data for the last 7 days
        const mockPerformanceData: PerformanceData[] = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          mockPerformanceData.push({
            date: date.toISOString().split('T')[0],
            pnl: Math.random() * 1000 - 200,
            winRate: Math.random() * 100,
            totalTrades: Math.floor(Math.random() * 10) + 1
          });
        }

        // Fetch AI insights
        const insightsResponse = await fetch(`/api/insights?userId=${mockUserId}&limit=5`);
        const insightsData = await insightsResponse.json();
        const insights: AIInsight[] = insightsData.map((item: any) => ({
          id: item.id,
          date: item.date,
          conclusion: item.conclusion,
          type: item.type
        }));

        setStats(mockStats);
        setPerformanceData(mockPerformanceData);
        setInsights(insights);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const dashboardStats = stats ? [
    {
      label: "Total Trades Today",
      value: stats.totalTrades.toString(),
      hint: "Closed and open positions from this session."
    },
    {
      label: "Net P&L Today",
      value: `$${stats.netPnl}`,
      hint: "Total profit/loss for today.",
      tone: stats.netPnl >= 0 ? "positive" as const : "negative" as const
    },
    {
      label: "Win Rate",
      value: `${stats.winRate}%`,
      hint: "Percentage of winning trades today."
    },
    {
      label: "Emotional Status",
      value: "Focused",
      hint: "Based on recent session analysis."
    }
  ] : [];

  if (loading) {
    return (
      <div className="space-y-8">
        <Header
          eyebrow="Today"
          title="Trading dashboard"
          description="Loading your trading data..."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel animate-pulse">
              <div className="h-4 bg-muted rounded mb-2"></div>
              <div className="h-8 bg-muted rounded mb-1"></div>
              <div className="h-3 bg-muted rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Header
        eyebrow="Today"
        title="Trading dashboard"
        description="Monitor execution, emotional state, and recent trades from a single dark workspace built for fast review."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <DashboardStatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <PerformanceChart data={performanceData} />
        <AIInsights insights={insights} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <RecentTradesList
          title="Recent trades"
          description="Latest trades and active positions ready for note, emotion, and exit updates."
          trades={mockTrades}
        />
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-foreground">Session radar</h2>
          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl border border-border bg-background/20 p-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Risk</p>
              <p className="mt-2 text-sm text-foreground">Hold size steady after losses.</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/20 p-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Emotion</p>
              <p className="mt-2 text-sm text-foreground">Calm early, more reactive after midday.</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/20 p-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Process</p>
              <p className="mt-2 text-sm text-foreground">Capture stop and target changes immediately.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
