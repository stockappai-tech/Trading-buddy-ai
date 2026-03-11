import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { RecentTradesList } from "@/components/dashboard/recent-trades-list";
import { Header } from "@/components/layout/header";
import { mockDashboardStats, mockTrades } from "@/lib/mock-data";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <Header
        eyebrow="Today"
        title="Trading dashboard"
        description="Monitor execution, emotional state, and recent trades from a single dark workspace built for fast review."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {mockDashboardStats.map((stat) => (
          <DashboardStatCard key={stat.label} {...stat} />
        ))}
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
