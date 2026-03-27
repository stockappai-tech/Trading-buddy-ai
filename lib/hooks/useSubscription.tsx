"use client";

import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { type SubscriptionTier, type TierFeatures, getTierFeatures, getTierConfig } from "@/lib/subscription";

interface SubscriptionContextValue {
  tier: SubscriptionTier;
  features: TierFeatures;
  tierName: string;
  badge: string;
  setTier: (tier: SubscriptionTier) => void;
  canAccess: (check: (f: TierFeatures) => boolean) => boolean;
  requireUpgrade: (check: (f: TierFeatures) => boolean) => SubscriptionTier | null;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [tier, setTierState] = useState<SubscriptionTier>("free");

  useEffect(() => {
    const stored = localStorage.getItem("subscriptionTier") as SubscriptionTier | null;
    if (stored && ["free", "pro", "elite"].includes(stored)) {
      setTierState(stored);
    }
  }, []);

  const setTier = useCallback((newTier: SubscriptionTier) => {
    setTierState(newTier);
    localStorage.setItem("subscriptionTier", newTier);
  }, []);

  const features = getTierFeatures(tier);
  const config = getTierConfig(tier);

  const canAccess = useCallback(
    (check: (f: TierFeatures) => boolean) => check(features),
    [features]
  );

  // Returns the minimum tier needed, or null if current tier is sufficient
  const requireUpgrade = useCallback(
    (check: (f: TierFeatures) => boolean): SubscriptionTier | null => {
      if (check(features)) return null;
      if (check(getTierFeatures("pro"))) return "pro";
      return "elite";
    },
    [features]
  );

  return (
    <SubscriptionContext.Provider
      value={{
        tier,
        features,
        tierName: config.name,
        badge: config.badge,
        setTier,
        canAccess,
        requireUpgrade,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error("useSubscription must be used within SubscriptionProvider");
  return ctx;
}
