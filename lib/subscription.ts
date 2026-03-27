export type SubscriptionTier = "free" | "pro" | "elite";

export interface TierConfig {
  name: string;
  price: number;          // monthly USD
  yearlyPrice: number;    // yearly USD (discounted)
  badge: string;
  color: string;
  features: TierFeatures;
}

export interface TierFeatures {
  // Watchlist
  maxWatchlistTickers: number;
  quoteRefreshMs: number;
  realtimeQuotes: boolean;

  // Journal & Trades
  maxTradesPerMonth: number;  // -1 = unlimited
  voiceCapture: boolean;
  emotionTracking: boolean;

  // AI Coach
  coachAccess: boolean;
  coachPersonas: number;       // 0, 1, or 3
  coachToneCustomization: boolean;
  coachMessagesPerDay: number; // -1 = unlimited

  // Academy
  academyAccess: boolean;
  academyLessons: number;      // -1 = all
  dailyAiTip: boolean;

  // Analytics
  analyticsAccess: boolean;
  analyticsDepth: "basic" | "full" | "advanced";
  aiInsights: boolean;
  performanceChart: boolean;

  // Live Session
  liveSessionAccess: boolean;
  liveSessionAiExtraction: boolean;
  goalTracking: boolean;

  // History
  historyDays: number;        // -1 = unlimited

  // News
  newsAccess: boolean;
  newsSentimentFilter: boolean;
  newsAiRanking: boolean;

  // Broker
  brokerIntegration: boolean;

  // Export
  pdfExport: boolean;
}

export const TIER_CONFIGS: Record<SubscriptionTier, TierConfig> = {
  free: {
    name: "Free",
    price: 0,
    yearlyPrice: 0,
    badge: "Free",
    color: "text-muted",
    features: {
      maxWatchlistTickers: 3,
      quoteRefreshMs: 15_000,
      realtimeQuotes: false,

      maxTradesPerMonth: 10,
      voiceCapture: true,
      emotionTracking: false,

      coachAccess: false,
      coachPersonas: 0,
      coachToneCustomization: false,
      coachMessagesPerDay: 0,

      academyAccess: false,
      academyLessons: 0,
      dailyAiTip: false,

      analyticsAccess: true,
      analyticsDepth: "basic",
      aiInsights: false,
      performanceChart: false,

      liveSessionAccess: true,
      liveSessionAiExtraction: false,
      goalTracking: false,

      historyDays: 7,

      newsAccess: true,
      newsSentimentFilter: false,
      newsAiRanking: false,

      brokerIntegration: false,
      pdfExport: false,
    },
  },

  pro: {
    name: "Pro",
    price: 19.99,
    yearlyPrice: 149.99,
    badge: "⚡ Pro",
    color: "text-accent",
    features: {
      maxWatchlistTickers: 15,
      quoteRefreshMs: 3_000,
      realtimeQuotes: true,

      maxTradesPerMonth: -1,
      voiceCapture: true,
      emotionTracking: true,

      coachAccess: true,
      coachPersonas: 3,
      coachToneCustomization: false,
      coachMessagesPerDay: 30,

      academyAccess: true,
      academyLessons: -1,
      dailyAiTip: true,

      analyticsAccess: true,
      analyticsDepth: "full",
      aiInsights: true,
      performanceChart: true,

      liveSessionAccess: true,
      liveSessionAiExtraction: true,
      goalTracking: true,

      historyDays: 180,

      newsAccess: true,
      newsSentimentFilter: true,
      newsAiRanking: true,

      brokerIntegration: false,
      pdfExport: true,
    },
  },

  elite: {
    name: "Elite",
    price: 49.99,
    yearlyPrice: 399.99,
    badge: "👑 Elite",
    color: "text-yellow-400",
    features: {
      maxWatchlistTickers: 50,
      quoteRefreshMs: 1_000,
      realtimeQuotes: true,

      maxTradesPerMonth: -1,
      voiceCapture: true,
      emotionTracking: true,

      coachAccess: true,
      coachPersonas: 3,
      coachToneCustomization: true,
      coachMessagesPerDay: -1,

      academyAccess: true,
      academyLessons: -1,
      dailyAiTip: true,

      analyticsAccess: true,
      analyticsDepth: "advanced",
      aiInsights: true,
      performanceChart: true,

      liveSessionAccess: true,
      liveSessionAiExtraction: true,
      goalTracking: true,

      historyDays: -1,

      newsAccess: true,
      newsSentimentFilter: true,
      newsAiRanking: true,

      brokerIntegration: true,
      pdfExport: true,
    },
  },
};

export function getTierFeatures(tier: SubscriptionTier): TierFeatures {
  return TIER_CONFIGS[tier].features;
}

export function getTierConfig(tier: SubscriptionTier): TierConfig {
  return TIER_CONFIGS[tier];
}

// Feature descriptions for the pricing page comparison
export const FEATURE_COMPARISON = [
  { label: "Watchlist tickers", free: "3", pro: "15", elite: "50" },
  { label: "Quote refresh rate", free: "15s delay", pro: "3s real-time", elite: "1s real-time" },
  { label: "Trades per month", free: "10", pro: "Unlimited", elite: "Unlimited" },
  { label: "Voice capture", free: "✓", pro: "✓", elite: "✓" },
  { label: "Emotion tracking", free: "—", pro: "✓", elite: "✓" },
  { label: "AI Coach", free: "—", pro: "3 personas · 30/day", elite: "Unlimited · Custom tone" },
  { label: "Trading Academy", free: "—", pro: "All lessons + AI tips", elite: "All lessons + AI tips" },
  { label: "Analytics", free: "Basic stats", pro: "Full + AI insights", elite: "Advanced + AI insights" },
  { label: "Performance chart", free: "—", pro: "✓", elite: "✓" },
  { label: "Live session AI", free: "—", pro: "AI trade extraction", elite: "AI trade extraction" },
  { label: "Goal tracking", free: "—", pro: "✓", elite: "✓" },
  { label: "Trade history", free: "7 days", pro: "180 days", elite: "Unlimited" },
  { label: "News sentiment filter", free: "—", pro: "✓", elite: "✓" },
  { label: "AI-ranked news", free: "—", pro: "✓", elite: "✓" },
  { label: "Broker integration", free: "—", pro: "—", elite: "✓" },
  { label: "PDF export", free: "—", pro: "✓", elite: "✓" },
] as const;
