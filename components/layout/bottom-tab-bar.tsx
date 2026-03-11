"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesColumn,
  House,
  Mic,
  Settings2
} from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { href: "/profile", label: "Profile", icon: Settings2 }
] as const;

export function BottomTabBar() {
  const pathname = usePathname();
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);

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
              {tabs.slice(0, 2).map((tab) => {
                const Icon = tab.icon;
                const isActive = pathname === tab.href;

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className="flex min-w-[68px] flex-col items-center gap-1 rounded-2xl px-2 py-2"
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

            <button
              type="button"
              onClick={() => setIsActionSheetOpen((current) => !current)}
              aria-label="Log trade"
              className="absolute left-1/2 top-0 flex h-16 w-16 -translate-x-1/2 -translate-y-5 items-center justify-center rounded-full border border-white/20 bg-accent text-accentForeground shadow-float transition-transform duration-200 ease-apple hover:scale-[1.02]"
            >
              <Mic className="h-6 w-6" />
            </button>

            <div className="flex flex-1 justify-between pl-9">
              {tabs.slice(2).map((tab) => {
                const Icon = tab.icon;
                const isActive = pathname === tab.href;

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className="flex min-w-[68px] flex-col items-center gap-1 rounded-2xl px-2 py-2"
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
    </>
  );
}
