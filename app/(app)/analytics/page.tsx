import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { Header } from "@/components/layout/header";
import { mockAnalyticsStats } from "@/lib/mock-data";

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <Header
        eyebrow="Analytics"
        title="Review the patterns"
        description="Study where P&L, discipline, and emotional behavior are reinforcing each other or breaking apart."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {mockAnalyticsStats.map((stat) => (
          <DashboardStatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-foreground">Execution notes</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            The analytics surface is intentionally lean: summary cards on top, deeper breakdowns
            next. This gives the app a clean foundation for charts and period reviews later.
          </p>
        </div>
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-foreground">What comes next</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
            <li>Connect Prisma queries for daily and period summary data.</li>
            <li>Add filters for strategy, date range, and emotional tags.</li>
            <li>Layer in AI-generated summaries after storage is reliable.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
