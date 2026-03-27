"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { useSubscription } from "@/lib/hooks/useSubscription";
import { type SubscriptionTier, TIER_CONFIGS, FEATURE_COMPARISON } from "@/lib/subscription";
import { Check, Zap, Crown, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PricingPage() {
  const { tier: currentTier, setTier } = useSubscription();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");

  const handleSubscribe = (tier: SubscriptionTier) => {
    // TODO: Integrate Stripe checkout here
    setTier(tier);
  };

  return (
    <div className="space-y-8">
      <Header
        eyebrow="Pricing"
        title="Upgrade your edge"
        description="Pick the plan that matches your trading style. Cancel anytime."
      />

      {/* Current plan banner */}
      <div className="surface-card glass-highlight p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted">Current plan:</span>
          <span className={cn("text-sm font-bold", TIER_CONFIGS[currentTier].color)}>
            {TIER_CONFIGS[currentTier].badge || TIER_CONFIGS[currentTier].name}
          </span>
        </div>
        {currentTier === "free" && (
          <span className="text-xs text-accent animate-pulse">
            Upgrade to unlock AI features →
          </span>
        )}
      </div>

      {/* Billing toggle */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 p-1">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={cn(
              "rounded-full px-5 py-2.5 text-sm font-medium transition-colors",
              billingCycle === "monthly"
                ? "bg-accent/15 text-accent"
                : "text-muted hover:text-foreground"
            )}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("yearly")}
            className={cn(
              "rounded-full px-5 py-2.5 text-sm font-medium transition-colors",
              billingCycle === "yearly"
                ? "bg-accent/15 text-accent"
                : "text-muted hover:text-foreground"
            )}
          >
            Yearly
            <span className="ml-2 rounded-full bg-green-500/15 px-2 py-0.5 text-xs text-green-400">
              Save 37%
            </span>
          </button>
        </div>
      </div>

      {/* Tier cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {(["free", "pro", "elite"] as SubscriptionTier[]).map((tier) => {
          const config = TIER_CONFIGS[tier];
          const isCurrentTier = currentTier === tier;
          const isPopular = tier === "pro";
          const price = billingCycle === "yearly"
            ? (config.yearlyPrice / 12).toFixed(2)
            : config.price.toFixed(2);

          return (
            <div
              key={tier}
              className={cn(
                "relative rounded-3xl border p-6 transition-all",
                isPopular
                  ? "border-accent/40 bg-accent/5 ring-1 ring-accent/20 scale-[1.02]"
                  : tier === "elite"
                    ? "border-yellow-500/30 bg-yellow-500/5"
                    : "border-white/10 bg-white/[0.02]"
              )}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-4 py-1">
                  <span className="text-xs font-bold text-accent-foreground">Most Popular</span>
                </div>
              )}
              {tier === "elite" && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-yellow-500 px-4 py-1">
                  <span className="text-xs font-bold text-black">Best Value</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {tier === "pro" && <Zap className="h-5 w-5 text-accent" />}
                {tier === "elite" && <Crown className="h-5 w-5 text-yellow-400" />}
                <h3 className={cn("text-xl font-bold", config.color)}>{config.name}</h3>
              </div>

              <div className="mt-4">
                {tier === "free" ? (
                  <div>
                    <p className="text-4xl font-bold text-foreground">$0</p>
                    <p className="text-sm text-muted mt-1">Free forever</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-4xl font-bold text-foreground">
                      ${price}
                      <span className="text-base font-normal text-muted">/mo</span>
                    </p>
                    <p className="text-sm text-muted mt-1">
                      {billingCycle === "yearly"
                        ? `$${config.yearlyPrice}/year · billed annually`
                        : `$${config.price}/month`}
                    </p>
                  </div>
                )}
              </div>

              <hr className="my-5 border-white/10" />

              <ul className="space-y-3">
                {getFeatureList(tier).map(({ text, highlight }) => (
                  <li key={text} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className={cn(
                        "h-4 w-4 mt-0.5 shrink-0",
                        highlight
                          ? tier === "elite" ? "text-yellow-400" : "text-accent"
                          : "text-muted/60"
                      )}
                    />
                    <span className={highlight ? "text-foreground" : "text-muted"}>{text}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(tier)}
                disabled={isCurrentTier}
                className={cn(
                  "mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition-all",
                  isCurrentTier
                    ? "border border-white/10 bg-white/5 text-muted cursor-default"
                    : isPopular
                      ? "button-primary"
                      : tier === "elite"
                        ? "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/25"
                        : "border border-white/10 bg-white/5 text-foreground hover:bg-white/10"
                )}
              >
                {isCurrentTier ? (
                  "Current Plan"
                ) : (
                  <>
                    {tier === "free" ? "Downgrade" : "Start Trading Smarter"}
                    {!isCurrentTier && tier !== "free" && <ArrowRight className="h-4 w-4" />}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Full comparison table */}
      <section className="surface-card glass-highlight p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Full feature comparison
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 text-left text-muted font-medium pr-4">Feature</th>
                <th className="py-3 text-center text-muted font-medium w-24">Free</th>
                <th className="py-3 text-center text-accent font-medium w-32">Pro</th>
                <th className="py-3 text-center text-yellow-400 font-medium w-32">Elite</th>
              </tr>
            </thead>
            <tbody>
              {FEATURE_COMPARISON.map((row) => (
                <tr key={row.label} className="border-b border-white/5">
                  <td className="py-3 text-muted pr-4">{row.label}</td>
                  <td className="py-3 text-center text-muted">{row.free}</td>
                  <td className="py-3 text-center text-foreground">{row.pro}</td>
                  <td className="py-3 text-center text-foreground">{row.elite}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ/Trust section */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="surface-card p-5">
          <h4 className="text-sm font-semibold text-foreground">Cancel anytime</h4>
          <p className="mt-1 text-sm text-muted">No lock-in contracts. Downgrade or cancel with one click.</p>
        </div>
        <div className="surface-card p-5">
          <h4 className="text-sm font-semibold text-foreground">7-day free trial</h4>
          <p className="mt-1 text-sm text-muted">Try Pro or Elite free for 7 days. No credit card required to start.</p>
        </div>
        <div className="surface-card p-5">
          <h4 className="text-sm font-semibold text-foreground">Secure payments</h4>
          <p className="mt-1 text-sm text-muted">Powered by Stripe. Your payment data never touches our servers.</p>
        </div>
      </section>
    </div>
  );
}

function getFeatureList(tier: SubscriptionTier): { text: string; highlight: boolean }[] {
  switch (tier) {
    case "free":
      return [
        { text: "3 watchlist tickers", highlight: false },
        { text: "15-second delayed quotes", highlight: false },
        { text: "10 trades per month", highlight: false },
        { text: "Voice trade capture", highlight: true },
        { text: "Basic analytics overview", highlight: false },
        { text: "7-day trade history", highlight: false },
        { text: "Market news feed", highlight: false },
      ];
    case "pro":
      return [
        { text: "Everything in Free, plus:", highlight: false },
        { text: "15 watchlist tickers", highlight: true },
        { text: "Real-time quotes (3s refresh)", highlight: true },
        { text: "Unlimited trades", highlight: true },
        { text: "AI Coach — 3 personas, 30 msgs/day", highlight: true },
        { text: "Full Trading Academy + AI tips", highlight: true },
        { text: "Advanced analytics + AI insights", highlight: true },
        { text: "Emotion tracking & psychology", highlight: true },
        { text: "Live session AI trade extraction", highlight: true },
        { text: "180-day trade history", highlight: false },
        { text: "Sentiment-filtered news", highlight: true },
        { text: "PDF export", highlight: false },
      ];
    case "elite":
      return [
        { text: "Everything in Pro, plus:", highlight: false },
        { text: "50 watchlist tickers", highlight: true },
        { text: "Ultra-fast quotes (1s refresh)", highlight: true },
        { text: "Unlimited AI Coach messages", highlight: true },
        { text: "Custom coach tone & style", highlight: true },
        { text: "Broker integration (Alpaca)", highlight: true },
        { text: "Advanced analytics suite", highlight: true },
        { text: "Unlimited trade history", highlight: true },
        { text: "Priority support", highlight: true },
      ];
  }
}
