"use client";

import { useSubscription } from "@/lib/hooks/useSubscription";
import { TIER_CONFIGS, FEATURE_COMPARISON } from "@/lib/subscription";
import { UpgradeModal } from "@/components/ui/upgrade-modal";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Zap, Crown, ArrowRight } from "lucide-react";
import Link from "next/link";

export function ProfileSubscription() {
  const { tier, badge, features, setTier } = useSubscription();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const config = TIER_CONFIGS[tier];

  return (
    <>
      <section className="surface-card glass-highlight p-5">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Subscription</p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <div>
            <h2 className={cn("text-lg font-semibold", config.color)}>
              {tier === "free" ? "Free Plan" : `Trading Buddy ${config.name}`}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {tier === "free"
                ? "Basic access with limited features. Upgrade to unlock AI coaching, real-time data, and more."
                : tier === "pro"
                  ? "Full access to AI Coach, Academy, real-time quotes, and advanced analytics."
                  : "Everything unlocked. Broker integration, unlimited AI Coach, and priority features."}
            </p>
            {tier !== "free" && (
              <p className="mt-2 text-xs text-muted">
                ${config.price}/mo · or ${(config.yearlyPrice / 12).toFixed(2)}/mo billed yearly
              </p>
            )}
          </div>
          <span className={cn(
            "pill-status shrink-0",
            tier === "elite"
              ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
              : tier === "pro"
                ? "border-accent/20 bg-accent/10 text-accent"
                : "border-white/10 bg-white/5 text-muted"
          )}>
            {badge}
          </span>
        </div>

        <div className="mt-4 flex gap-2">
          {tier === "free" && (
            <Link href={"/pricing" as any} className="button-primary px-4 py-2 text-sm gap-1.5">
              <Zap className="h-4 w-4" />
              Upgrade to Pro
            </Link>
          )}
          {tier === "pro" && (
            <Link href={"/pricing" as any} className="flex items-center gap-1.5 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-2 text-sm font-medium text-yellow-400 hover:bg-yellow-500/20 transition-colors">
              <Crown className="h-4 w-4" />
              Upgrade to Elite
            </Link>
          )}
          {tier !== "free" && (
            <button
              onClick={() => setTier("free")}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-muted hover:text-foreground hover:bg-white/10 transition-colors"
            >
              Cancel subscription
            </button>
          )}
        </div>

        {/* Quick feature summary */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2">
            <span className="text-muted">Watchlist</span>
            <span className={cn("ml-1 font-medium", config.color)}>
              {features.maxWatchlistTickers} tickers
            </span>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2">
            <span className="text-muted">Quotes</span>
            <span className={cn("ml-1 font-medium", config.color)}>
              {features.quoteRefreshMs >= 10000 ? `${features.quoteRefreshMs / 1000}s delay` : `${features.quoteRefreshMs / 1000}s real-time`}
            </span>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2">
            <span className="text-muted">Trades</span>
            <span className={cn("ml-1 font-medium", config.color)}>
              {features.maxTradesPerMonth === -1 ? "Unlimited" : `${features.maxTradesPerMonth}/mo`}
            </span>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2">
            <span className="text-muted">AI Coach</span>
            <span className={cn("ml-1 font-medium", features.coachAccess ? config.color : "text-muted/40")}>
              {features.coachAccess ? "Active" : "Locked"}
            </span>
          </div>
        </div>
      </section>

      {/* Dev tier switcher - remove in production */}
      <section className="surface-card border-dashed border-yellow-500/30 p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-yellow-400/60 mb-3">
          Dev Mode · Tier Switcher
        </p>
        <div className="flex gap-2">
          {(["free", "pro", "elite"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTier(t)}
              className={cn(
                "flex-1 rounded-xl border py-2.5 text-sm font-medium transition-all",
                tier === t
                  ? t === "elite"
                    ? "border-yellow-500/40 bg-yellow-500/15 text-yellow-400"
                    : t === "pro"
                      ? "border-accent/40 bg-accent/15 text-accent"
                      : "border-white/20 bg-white/10 text-foreground"
                  : "border-white/10 text-muted hover:text-foreground hover:bg-white/5"
              )}
            >
              {TIER_CONFIGS[t].badge || TIER_CONFIGS[t].name}
            </button>
          ))}
        </div>
      </section>

      <UpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </>
  );
}
