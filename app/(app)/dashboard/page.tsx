"use client";

import { useEffect, useState } from "react";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { RecentTradesList } from "@/components/dashboard/recent-trades-list";
import { PerformanceChart } from "@/components/analytics/performance-chart";
import { AIInsights } from "@/components/analytics/ai-insights";
import { Header } from "@/components/layout/header";
import { mockTrades } from "@/lib/mock-data";
import { Flame, Brain } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardStats {
  totalTrades: number;
  netPnl: number;
  winRate: number;
  disciplineStreak: number;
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

interface EmotionWinRate {
  emotion: string;
  winRate: number;
  trades: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [emotionStats, setEmotionStats] = useState<EmotionWinRate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const mockUserId = "user_123";

        const mockStats: DashboardStats = {
          totalTrades: 6,
          netPnl: 420,
          winRate: 60,
          disciplineStreak: 4,
        };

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

        const mockEmotionStats: EmotionWinRate[] = [
          { emotion: "Focused", winRate: 72, trades: 18 },
          { emotion: "Confident", winRate: 65, trades: 12 },
          { emotion: "Calm", winRate: 61, trades: 8 },
          { emotion: "Anxious", winRate: 38, trades: 6 },
          { emotion: "FOMO", winRate: 22, trades: 4 },
          { emotion: "Revenge", winRate: 15, trades: 3 },
        ];

        let fetchedInsights: AIInsight[] = [];
        try {
          const insightsResponse = await fetch(`/api/insights?userId=${mockUserId}&limit=5`);
          const insightsData = await insightsResponse.json();
          fetchedInsights = insightsData.map((item: { id: string; date: string; conclusion: string; type: string }) => ({
            id: item.id,
            date: item.date,
            conclusion: item.conclusion,
            type: item.type,
          }));
        } catch {
          /* insights API may not exist yet */
        }

        setStats(mockStats);
        setPerformanceData(mockPerformanceData);
        setInsights(fetchedInsights);
        setEmotionStats(mockEmotionStats);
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
      label: "Discipline Streak",
      value: `${stats.disciplineStreak} days`,
      hint: "Consecutive sessions following your rules.",
      tone: "positive" as const,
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

        {/* Psychology Map + Discipline Streak */}
        <div className="space-y-6">
          {/* Discipline Streak */}
          <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
            <div className="flex items-center gap-3 mb-4">
              <Flame className="h-5 w-5 text-orange-400" />
              <h2 className="text-lg font-semibold text-foreground">Discipline Streak</h2>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold text-orange-400">
                {stats?.disciplineStreak ?? 0}
              </span>
              <span className="text-muted text-sm">consecutive days</span>
            </div>
            <p className="mt-2 text-xs text-muted">
              Sessions where you followed your rules with no manual interventions.
            </p>
          </div>

          {/* Psychology Map */}
          <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="h-5 w-5 text-purple-400" />
              <h2 className="text-lg font-semibold text-foreground">Psychology Map</h2>
            </div>
            <p className="text-xs text-muted mb-4">Win rate by emotional state</p>
            <div className="space-y-3">
              {emotionStats.map((es) => (
                <div key={es.emotion} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground">{es.emotion}</span>
                    <span className="text-muted">{es.winRate}% ({es.trades})</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        es.winRate >= 50 ? "bg-green-500" : "bg-red-500"
                      )}
                      style={{ width: `${es.winRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
