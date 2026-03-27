"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesColumn,
  Crown,
  GraduationCap,
  History,
  House,
  Lock,
  MessageSquare,
  Mic,
  Settings2,
  Star,
  Zap,
} from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { useSubscription } from "@/lib/hooks/useSubscription";
import { UpgradeModal } from "@/components/ui/upgrade-modal";

const tabs = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/history", label: "History", icon: History },
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/academy", label: "Academy", icon: GraduationCap, requiresPro: true },
  { href: "/coach", label: "Coach", icon: MessageSquare, requiresPro: true },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { href: "/pricing", label: "Pricing", icon: Zap },
  { href: "/profile", label: "Profile", icon: Settings2 }
] as const;

export function BottomTabBar() {
  const pathname = usePathname();
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const { tier, badge, features } = useSubscription();

  return (
    <>
      {isActionSheetOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setIsActionSheetOpen(false)}
        />
      ) : null}

      {isActionSheetOpen ? (
        <div className="fixed inset-x-4 bottom-28 z-50 mx-auto max-w-md modal-shell p-4 lg:inset-auto lg:bottom-10 lg:left-[calc(50%-220px)] lg:w-[320px]">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-accent">
              Quick capture
            </p>
            <h2 className="text-lg font-semibold text-foreground">Log a trade fast</h2>
            <p className="text-sm text-muted">
              Jump straight into voice capture or open the manual trade form.
            </p>
          </div>

          <div className="mt-4 grid gap-3">
            <Link
              href="/journal#voice-capture"
              onClick={() => setIsActionSheetOpen(false)}
              className="button-primary h-12 w-full"
            >
              Voice log trade
            </Link>
            <Link
              href="/journal"
              onClick={() => setIsActionSheetOpen(false)}
              className="button-secondary h-12 w-full"
            >
              Manual trade entry
            </Link>
          </div>
        </div>
      ) : null}

      <aside className="surface-card glass-highlight hidden h-fit flex-col justify-between p-4 lg:flex">
        <div>
          <div className="px-3 pb-6 pt-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-accent">
              Trading Buddy
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-foreground">Control deck</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Journal first. Review fast. Keep the interface calm during live trading.
            </p>
          </div>

          <nav className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = pathname === tab.href;

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium transition-all duration-200 ease-apple",
                    isActive
                      ? "border-accent/20 bg-accent/10 text-foreground"
                      : "border-transparent text-muted hover:border-white/10 hover:bg-white/5 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "rounded-2xl px-2.5 py-2 transition-colors",
                      isActive ? "bg-accent/12 text-accent" : "text-muted"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 rounded-3xl border border-accent/20 bg-accent/5 p-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                Your Plan
              </p>
              <span className={cn(
                "text-sm font-bold",
                tier === "elite" ? "text-yellow-400" : tier === "pro" ? "text-accent" : "text-muted"
              )}>
                {badge}
              </span>
            </div>
            {tier === "free" ? (
              <>
                <p className="mt-2 text-xs text-muted">
                  Upgrade to unlock AI Coach, Academy, real-time quotes, and more.
                </p>
                <Link
                  href="/pricing"
                  className="button-primary mt-3 h-10 w-full gap-2 text-sm"
                >
                  <Zap className="h-4 w-4" />
                  Upgrade Now
                </Link>
              </>
            ) : (
              <>
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={features.coachAccess ? "text-accent" : "text-muted/40"}>●</span>
                    <span className={features.coachAccess ? "text-foreground" : "text-muted"}>AI Coach</span>
                    {features.coachAccess
                      ? <span className="pill-status border-accent/20 bg-accent/10 text-accent text-[10px]">Active</span>
                      : <Lock className="h-3 w-3 text-muted/40" />}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className={features.academyAccess ? "text-accent" : "text-muted/40"}>●</span>
                    <span className={features.academyAccess ? "text-foreground" : "text-muted"}>Academy</span>
                    {features.academyAccess
                      ? <span className="pill-status border-accent/20 bg-accent/10 text-accent text-[10px]">Active</span>
                      : <Lock className="h-3 w-3 text-muted/40" />}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className={features.brokerIntegration ? "text-yellow-400" : "text-muted/40"}>●</span>
                    <span className={features.brokerIntegration ? "text-foreground" : "text-muted"}>Broker</span>
                    {features.brokerIntegration
                      ? <span className="pill-status border-yellow-500/20 bg-yellow-500/10 text-yellow-400 text-[10px]">Active</span>
                      : <Lock className="h-3 w-3 text-muted/40" />}
                  </div>
                </div>
                {tier === "pro" && (
                  <Link
                    href="/pricing"
                    className="mt-3 flex items-center gap-1.5 text-xs text-yellow-400 hover:underline"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    Upgrade to Elite
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Quick capture
          </p>
          <button
            type="button"
            onClick={() => setIsActionSheetOpen((current) => !current)}
            className="button-primary mt-4 h-12 w-full gap-2"
          >
            <Mic className="h-5 w-5" />
            Log trade
          </button>
        </div>
      </aside>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="pointer-events-auto relative w-full max-w-md">
          <nav className="tabbar-shell flex items-end justify-between px-5 pb-3 pt-3">
            <div className="flex flex-1 justify-between pr-9">
              {/* Left side: Dashboard, Journal, History, Watchlist */}
              {tabs.slice(0, 4).map((tab) => {
                const Icon = tab.icon;
                const isActive = pathname === tab.href;

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className="flex flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2"
                  >
                    <div
                      className={cn(
                        "rounded-2xl px-3 py-2 transition-all duration-200 ease-apple",
                        isActive ? "bg-accent/12 text-accent" : "text-muted"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={cn(
                        "text-[11px] font-medium",
                        isActive ? "text-foreground" : "text-muted"
                      )}
                    >
                      {tab.label}
                    </span>
                  </Link>
                );
              })}
            </div>

            <Link
              href="/live-session"
              aria-label="Live Session"
              className={cn(
                "absolute left-1/2 top-0 flex h-16 w-16 -translate-x-1/2 -translate-y-5 items-center justify-center rounded-full border border-white/20 shadow-float transition-transform duration-200 ease-apple hover:scale-[1.02]",
                pathname === "/live-session"
                  ? "bg-accent text-accentForeground"
                  : "bg-accent text-accentForeground"
              )}
            >
              <Mic className="h-6 w-6" />
            </Link>

            <div className="flex flex-1 justify-between pl-9">
              {/* Right side: Academy, Coach, Analytics, Profile */}
              {tabs.slice(4).map((tab) => {
                const Icon = tab.icon;
                const isActive = pathname === tab.href;

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className="flex flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2"
                  >
                    <div
                      className={cn(
                        "rounded-2xl px-3 py-2 transition-all duration-200 ease-apple",
                        isActive ? "bg-accent/12 text-accent" : "text-muted"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={cn(
                        "text-[11px] font-medium",
                        isActive ? "text-foreground" : "text-muted"
                      )}
                    >
                      {tab.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>

      <UpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        highlightTier="pro"
      />
    </>
  );
}
