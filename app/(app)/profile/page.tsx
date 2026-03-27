import { BrokerSettings } from "@/components/broker/broker-settings";
import { Header } from "@/components/layout/header";
import { ProfileSubscription } from "@/components/profile/profile-subscription";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <Header
        eyebrow="Profile"
        title="Settings and plan"
        description="Manage preferences, voice behavior, subscription access, and the personal rules that shape your trading workflow."
      />

      <ProfileSubscription />

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-4">Broker integration</h2>
        <BrokerSettings />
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
