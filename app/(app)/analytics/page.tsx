"use client";

import { useEffect, useState } from "react";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { PerformanceChart } from "@/components/analytics/performance-chart";
import { AIInsights } from "@/components/analytics/ai-insights";
import { Header } from "@/components/layout/header";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AnalyticsStats {
  totalTrades: number;
  avgWinner: number;
  avgLoser: number;
  topSetup: string;
}

interface PerformanceData {
  date: string;
  pnl: number;
  winRate: number;
  totalTrades: number;
}

interface TradeDistribution {
  name: string;
  value: number;
  color: string;
}

interface AIInsight {
  id: string;
  date: string;
  conclusion: string;
  type: 'strength' | 'improvement' | 'pattern';
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [tradeDistribution, setTradeDistribution] = useState<TradeDistribution[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        // Mock data for now - replace with real API calls
        const mockStats: AnalyticsStats = {
          totalTrades: 42,
          avgWinner: 188,
          avgLoser: -102,
          topSetup: "Breakout"
        };

        // Mock performance data for the last 30 days
        const mockPerformanceData: PerformanceData[] = [];
        for (let i = 29; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          mockPerformanceData.push({
            date: date.toISOString().split('T')[0],
            pnl: Math.random() * 2000 - 500,
            winRate: Math.random() * 100,
            totalTrades: Math.floor(Math.random() * 5) + 1
          });
        }

        // Mock trade distribution
        const mockTradeDistribution: TradeDistribution[] = [
          { name: 'Winners', value: 25, color: '#10b981' },
          { name: 'Losers', value: 12, color: '#ef4444' },
          { name: 'Breakeven', value: 5, color: '#6b7280' }
        ];

        // Fetch AI insights
        let insights: AIInsight[] = [];
        try {
          const insightsResponse = await fetch(`/api/insights?userId=user_123&limit=10`);
          const insightsData = await insightsResponse.json();
          if (Array.isArray(insightsData)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            insights = insightsData.map((item: any) => ({
              id: item.id,
              date: item.date,
              conclusion: item.conclusion,
              type: item.type
            }));
          }
        } catch {
          // Insights unavailable — continue with empty list
        }

        setStats(mockStats);
        setPerformanceData(mockPerformanceData);
        setTradeDistribution(mockTradeDistribution);
        setInsights(insights);
      } catch (error) {
        console.error("Failed to fetch analytics data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  const analyticsStats = stats ? [
    {
      label: "30D Trades",
      value: stats.totalTrades.toString(),
      hint: "Total trades in the last 30 days."
    },
    {
      label: "Avg Winner",
      value: `$${stats.avgWinner}`,
      hint: "Average profit per winning trade.",
      tone: "positive" as const
    },
    {
      label: "Avg Loser",
      value: `$${stats.avgLoser}`,
      hint: "Average loss per losing trade.",
      tone: "negative" as const
    },
    {
      label: "Top Setup",
      value: stats.topSetup,
      hint: "Most profitable trading setup."
    }
  ] : [];

  if (loading) {
    return (
      <div className="space-y-8">
        <Header
          eyebrow="Analytics"
          title="Review the patterns"
          description="Loading your analytics data..."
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
        eyebrow="Analytics"
        title="Review the patterns"
        description="Study where P&L, discipline, and emotional behavior are reinforcing each other or breaking apart."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {analyticsStats.map((stat) => (
          <DashboardStatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <PerformanceChart data={performanceData} />
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-foreground mb-4">Trade Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={tradeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {tradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {tradeDistribution.map((item) => (
              <div key={item.name} className="text-xs">
                <div
                  className="w-3 h-3 rounded-full mx-auto mb-1"
                  style={{ backgroundColor: item.color }}
                ></div>
                <div className="font-medium">{item.name}</div>
                <div className="text-muted">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <AIInsights insights={insights} />
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-foreground mb-4">Performance Metrics</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted">Total Return (30D)</span>
              <span className="font-medium">$2,340</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted">Best Day</span>
              <span className="font-medium text-green-600">+$580</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted">Worst Day</span>
              <span className="font-medium text-red-600">-$240</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted">Avg Daily P&L</span>
              <span className="font-medium">$78</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted">Sharpe Ratio</span>
              <span className="font-medium">1.23</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
