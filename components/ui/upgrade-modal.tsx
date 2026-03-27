"use client";

import { X, Zap, Crown, Check } from "lucide-react";
import { type SubscriptionTier, TIER_CONFIGS, FEATURE_COMPARISON } from "@/lib/subscription";
import { useSubscription } from "@/lib/hooks/useSubscription";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  highlightTier?: SubscriptionTier;
  featureMessage?: string;
}

export function UpgradeModal({ open, onClose, highlightTier, featureMessage }: UpgradeModalProps) {
  const { tier: currentTier, setTier } = useSubscription();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");

  if (!open) return null;

  const handleSubscribe = (tier: SubscriptionTier) => {
    // TODO: Integrate Stripe/payment processor here
    // For now, simulate subscription
    setTier(tier);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto modal-shell p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-muted hover:text-foreground hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
            Upgrade your trading
          </p>
          <h2 className="mt-2 text-2xl font-bold text-foreground">
            Choose your plan
          </h2>
          {featureMessage && (
            <p className="mt-2 text-sm text-muted">{featureMessage}</p>
          )}

          {/* Billing toggle */}
          <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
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
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                billingCycle === "yearly"
                  ? "bg-accent/15 text-accent"
                  : "text-muted hover:text-foreground"
              )}
            >
              Yearly
              <span className="ml-1.5 text-xs text-green-400">Save 37%</span>
            </button>
          </div>
        </div>

        {/* Tier cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {(["free", "pro", "elite"] as SubscriptionTier[]).map((tier) => {
            const config = TIER_CONFIGS[tier];
            const isCurrentTier = currentTier === tier;
            const isHighlighted = highlightTier === tier || (!highlightTier && tier === "pro");
            const price = billingCycle === "yearly"
              ? (config.yearlyPrice / 12).toFixed(2)
              : config.price.toFixed(2);
            const totalPrice = billingCycle === "yearly" ? config.yearlyPrice : config.price;

            return (
              <div
                key={tier}
                className={cn(
                  "relative rounded-3xl border p-5 transition-all",
                  isHighlighted
                    ? "border-accent/40 bg-accent/5 ring-1 ring-accent/20"
                    : "border-white/10 bg-white/[0.02]"
                )}
              >
                {isHighlighted && tier !== "free" && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1">
                    <span className="text-xs font-bold text-accent-foreground">
                      {tier === "pro" ? "Most Popular" : "Best Value"}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {tier === "pro" && <Zap className="h-5 w-5 text-accent" />}
                  {tier === "elite" && <Crown className="h-5 w-5 text-yellow-400" />}
                  <h3 className={cn("text-lg font-bold", config.color)}>{config.name}</h3>
                </div>

                <div className="mt-3">
                  {tier === "free" ? (
                    <p className="text-3xl font-bold text-foreground">$0</p>
                  ) : (
                    <>
                      <p className="text-3xl font-bold text-foreground">
                        ${price}
                        <span className="text-sm font-normal text-muted">/mo</span>
                      </p>
                      {billingCycle === "yearly" && (
                        <p className="text-xs text-muted mt-1">
                          ${totalPrice}/year · billed annually
                        </p>
                      )}
                    </>
                  )}
                </div>

                {/* Key features */}
                <ul className="mt-4 space-y-2">
                  {getKeyFeatures(tier).map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm">
                      <Check className={cn("h-4 w-4 mt-0.5 shrink-0", tier === "elite" ? "text-yellow-400" : "text-accent")} />
                      <span className="text-muted">{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  onClick={() => handleSubscribe(tier)}
                  disabled={isCurrentTier}
                  className={cn(
                    "mt-5 w-full rounded-2xl py-3 text-sm font-semibold transition-all",
                    isCurrentTier
                      ? "border border-white/10 bg-white/5 text-muted cursor-default"
                      : isHighlighted
                        ? "button-primary"
                        : "border border-white/10 bg-white/5 text-foreground hover:bg-white/10"
                  )}
                >
                  {isCurrentTier ? "Current Plan" : tier === "free" ? "Downgrade" : "Upgrade Now"}
                </button>
              </div>
            );
          })}
        </div>

        {/* Feature comparison table */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-foreground mb-3">Full feature comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-2 text-left text-muted font-medium">Feature</th>
                  <th className="py-2 text-center text-muted font-medium">Free</th>
                  <th className="py-2 text-center text-accent font-medium">Pro</th>
                  <th className="py-2 text-center text-yellow-400 font-medium">Elite</th>
                </tr>
              </thead>
              <tbody>
                {FEATURE_COMPARISON.map((row) => (
                  <tr key={row.label} className="border-b border-white/5">
                    <td className="py-2.5 text-muted">{row.label}</td>
                    <td className="py-2.5 text-center text-muted">{row.free}</td>
                    <td className="py-2.5 text-center text-foreground">{row.pro}</td>
                    <td className="py-2.5 text-center text-foreground">{row.elite}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function getKeyFeatures(tier: SubscriptionTier): string[] {
  switch (tier) {
    case "free":
      return [
        "3 watchlist tickers",
        "10 trades per month",
        "Voice trade capture",
        "Basic analytics",
        "7-day trade history",
        "Market news feed",
      ];
    case "pro":
      return [
        "15 watchlist tickers",
        "Real-time quotes (3s)",
        "Unlimited trades",
        "AI Coach — 3 personas",
        "Full Trading Academy",
        "AI-powered analytics",
        "180-day history",
        "Sentiment-filtered news",
        "PDF export",
      ];
    case "elite":
      return [
        "50 watchlist tickers",
        "Ultra-fast quotes (1s)",
        "Unlimited AI Coach",
        "Custom coach tone",
        "Broker integration",
        "Advanced analytics",
        "Unlimited history",
        "Everything in Pro",
      ];
  }
}

// Smaller inline upgrade prompt for gated feature sections
export function UpgradePrompt({
  feature,
  requiredTier,
  onUpgrade,
}: {
  feature: string;
  requiredTier: SubscriptionTier;
  onUpgrade: () => void;
}) {
  const config = TIER_CONFIGS[requiredTier];

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-accent/20 bg-accent/5 p-8 text-center">
      <div className="rounded-full bg-accent/10 p-3 mb-4">
        {requiredTier === "elite" ? (
          <Crown className="h-8 w-8 text-yellow-400" />
        ) : (
          <Zap className="h-8 w-8 text-accent" />
        )}
      </div>
      <h3 className="text-lg font-semibold text-foreground">{feature}</h3>
      <p className="mt-2 text-sm text-muted max-w-sm">
        This feature is available on the <span className={config.color}>{config.name}</span> plan.
        Upgrade to unlock it and take your trading to the next level.
      </p>
      <button
        onClick={onUpgrade}
        className="button-primary mt-4 px-6 py-3 text-sm"
      >
        Upgrade to {config.name} — ${config.price}/mo
      </button>
      <p className="mt-2 text-xs text-muted">
        or ${(config.yearlyPrice / 12).toFixed(2)}/mo billed yearly
      </p>
    </div>
  );
}
