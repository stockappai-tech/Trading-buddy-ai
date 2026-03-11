import { Header } from "@/components/layout/header";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <Header
        eyebrow="Profile"
        title="Settings and plan"
        description="Manage preferences, voice behavior, subscription access, and the personal rules that shape your trading workflow."
      />

      <section className="surface-card glass-highlight p-5">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Subscription</p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Trading Buddy Pro</h2>
            <p className="mt-1 text-sm text-muted">
              Unlock advanced analytics, deeper psychology insights, and richer summaries.
            </p>
          </div>
          <span className="pill-status border-accent/20 bg-accent/10 text-accent">Active</span>
        </div>
      </section>

      <section className="space-y-3">
        <div className="surface-card p-4">
          <h3 className="text-sm font-semibold text-foreground">Voice preferences</h3>
          <p className="mt-1 text-sm text-muted">Choose transcript-first or voice-first capture.</p>
        </div>
        <div className="surface-card p-4">
          <h3 className="text-sm font-semibold text-foreground">Journal defaults</h3>
          <p className="mt-1 text-sm text-muted">Set preferred strategy labels, emotion chips, and daily summary timing.</p>
        </div>
        <div className="surface-card p-4">
          <h3 className="text-sm font-semibold text-foreground">Account</h3>
          <p className="mt-1 text-sm text-muted">Authentication and billing can be connected later without changing this layout.</p>
        </div>
      </section>
    </div>
  );
}
