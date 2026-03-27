import type { TradeCardItem } from "@/types/trade";

export type MockQuote = {
  symbol: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
};

export type MockNewsItem = {
  id: string;
  ticker: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  timestamp: string;
  sentiment: "positive" | "negative" | "neutral";
  image?: string;
};

/**
 * Generate realistic price movements for mock quotes
 * Simulates intraday volatility with small random changes
 */
function generateMockPrice(basePrice: number, baseChangePercent: number): MockQuote {
  // Add small random variation (+/- 0.5%) to simulate intraday movement
  const volatility = (Math.random() - 0.5) * 1;
  const newChangePercent = baseChangePercent + volatility;
  const priceChangeFromBase = (basePrice / (1 + baseChangePercent / 100)) * (newChangePercent / 100);
  const newPrice = basePrice + priceChangeFromBase;

  return {
    symbol: "",
    price: Math.round(newPrice * 100) / 100,
    change: Math.round((newPrice - basePrice / (1 + baseChangePercent / 100)) * 100) / 100,
    changePercent: Math.round(newChangePercent * 100) / 100,
  };
}

export type MockSession = {
  id: string;
  userId: string;
  date: Date;
  transcript: string;
  markdownDebrief?: string;
  overallEmotion?: string;
  totalPnl?: number;
  extractedData: {
    trades?: Array<{
      ticker?: string;
      action?: string;
      price?: number;
      stopLoss?: number;
      takeProfit?: number;
    }>;
    emotions?: string[];
    notes?: string[];
  };
  summary: string;
  conclusions: string[];
  dailyGoals?: {
    maxTrades: number;
    profitTarget: number;
  };
  createdAt: Date;
};

export const mockDashboardStats = [
  { label: "Total Trades Today", value: "6", hint: "Closed and open positions from this session." },
  { label: "Net P&L Today", value: "+$420", hint: "Starter placeholder for live summary sync.", tone: "positive" as const },
  { label: "Win Rate", value: "60%", hint: "Based on completed trades so far." },
  { label: "Emotional Status", value: "Focused", hint: "Calm early, slight hesitation after noon." }
];

export const mockAnalyticsStats = [
  { label: "30D Trades", value: "42", hint: "Sample volume for a medium-activity trader." },
  { label: "Avg Winner", value: "$188", hint: "Ready for real data from period summaries.", tone: "positive" as const },
  { label: "Avg Loser", value: "-$102", hint: "Supports risk-control review.", tone: "negative" as const },
  { label: "Top Setup", value: "Breakout", hint: "Placeholder until strategy tracking is live." }
];

export const mockTrades: TradeCardItem[] = [
  {
    id: "trade_1",
    ticker: "NVDA",
    side: "Long",
    strategy: "Opening range breakout",
    status: "Open",
    entry: "$482.50",
    stopLoss: "$479.00",
    takeProfit: "$488.00",
    emotion: "Calm"
  },
  {
    id: "trade_2",
    ticker: "AMD",
    side: "Long",
    strategy: "Intraday breakout",
    status: "Planned",
    entry: "$176.20",
    stopLoss: "$174.90",
    takeProfit: "$179.80",
    emotion: "Focused"
  },
  {
    id: "trade_3",
    ticker: "TSLA",
    side: "Short",
    strategy: "Failed push",
    status: "Open",
    entry: "$201.15",
    stopLoss: "$203.40",
    takeProfit: "$196.50",
    emotion: "Nervous"
  }
];


export const mockSessions: MockSession[] = [
  {
    id: "session_mock_1",
    userId: "user_123",
    date: new Date("2026-03-26T00:00:00.000Z"),
    transcript:
      "Long NVDA 482.5, stop 479, target 488. Opening range breakout. Felt calm on entry and stayed disciplined.",
    summary: "Clean opening range breakout on NVDA with controlled execution and rule-following.",
    conclusions: [
      "Best trades came when the setup and risk were defined before entry.",
      "Calm execution improved follow-through."
    ],
    extractedData: {
      trades: [
        {
          ticker: "NVDA",
          action: "long",
          price: 482.5,
          stopLoss: 479,
          takeProfit: 488,
        }
      ],
      emotions: ["Calm", "Focused"],
      notes: ["Opening range breakout held above premarket high."]
    },
    markdownDebrief:
      "## Session Debrief\n\n- Entry was aligned with the opening range plan.\n- Risk was defined before execution.\n- Emotional state stayed stable through the move.",
    overallEmotion: "Calm",
    totalPnl: 420,
    dailyGoals: {
      maxTrades: 3,
      profitTarget: 500,
    },
    createdAt: new Date("2026-03-26T14:32:00.000Z"),
  },
  {
    id: "session_mock_2",
    userId: "user_123",
    date: new Date("2026-03-25T00:00:00.000Z"),
    transcript:
      "Short TSLA at 201.15 against failed push, stop 203.4, target 196.5. Felt a bit nervous after entry but stayed with the plan.",
    summary: "TSLA short was well-structured, but confidence faded slightly after entry.",
    conclusions: [
      "Good read on failed push structure.",
      "Need to reduce hesitation once the plan is already valid."
    ],
    extractedData: {
      trades: [
        {
          ticker: "TSLA",
          action: "short",
          price: 201.15,
          stopLoss: 203.4,
          takeProfit: 196.5,
        }
      ],
      emotions: ["Nervous"],
      notes: ["Entry was valid, but internal conviction dipped after entry."]
    },
    markdownDebrief:
      "## Session Debrief\n\n- Thesis was correct.\n- Emotional management weakened after execution.\n- The setup still worked because risk was respected.",
    overallEmotion: "Nervous",
    totalPnl: 185,
    dailyGoals: {
      maxTrades: 4,
      profitTarget: 400,
    },
    createdAt: new Date("2026-03-25T15:18:00.000Z"),
  }
];

// Mock quotes data for watchlist
export const mockQuotes: Record<string, MockQuote> = {
  AAPL: {
    symbol: "AAPL",
    price: 172.45,
    change: 2.15,
    changePercent: 1.27
  },
  TSLA: {
    symbol: "TSLA",
    price: 248.32,
    change: -3.18,
    changePercent: -1.27
  },
  NVDA: {
    symbol: "NVDA",
    price: 825.64,
    change: 12.48,
    changePercent: 1.54
  },
  SPY: {
    symbol: "SPY",
    price: 589.12,
    change: 4.21,
    changePercent: 0.72
  },
  QQQ: {
    symbol: "QQQ",
    price: 445.78,
    change: 8.32,
    changePercent: 1.90
  },
  ONDS: {
    symbol: "ONDS",
    price: 65.42,
    change: -0.58,
    changePercent: -0.88
  }
};

// Mock news data for watchlist
export const mockNews: MockNewsItem[] = [
  {
    id: "mock_news_1",
    ticker: "AAPL",
    headline: "Is This the Best Vanguard AI ETF for 2026?",
    summary: "Apple's AI integration strategy and product roadmap make it an attractive long-term hold for AI-focused portfolios. The company's partnership with major AI providers and in-house development efforts position it well in the evolving landscape.",
    source: "MarketWatch",
    url: "https://marketwatch.com",
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    sentiment: "positive",
    image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=200"
  },
  {
    id: "mock_news_2",
    ticker: "TSLA",
    headline: "Tesla Stock Falls, SpaceX IPO Estimates May Not Help It Snap 5-Week Losing Run",
    summary: "Tesla shares continue their downward trend as market sentiment shifts. Despite upcoming SpaceX IPO news, analysts suggest Tesla's near-term catalysts remain limited. Traditional automakers gain market share in EV segment.",
    source: "Seeking Alpha",
    url: "https://seekingalpha.com",
    timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
    sentiment: "negative",
    image: "https://images.unsplash.com/photo-1560958089-b8a63fd694c1?w=200"
  },
  {
    id: "mock_news_3",
    ticker: "NVDA",
    headline: "Why Nvidia Stock Is Rocketing Higher This Week",
    summary: "NVIDIA's latest earnings beat expectations and management raised full-year guidance. Strong demand for AI chips continues unabated with data center revenue up 40% year-over-year. Analysts remain bullish on the company's prospects.",
    source: "The Motley Fool",
    url: "https://themotleyfool.com",
    timestamp: new Date(Date.now() - 180 * 60000).toISOString(),
    sentiment: "positive",
    image: "https://images.unsplash.com/photo-1526374965328-7f5ae4e8a83f?w=200"
  },
  {
    id: "mock_news_4",
    ticker: "SPY",
    headline: "Market Rally Continues as Fed Signals Pause in Rate Hikes",
    summary: "The S&P 500 reaches new highs after Federal Reserve officials indicated a pause in interest rate increases. Market participants react positively to dovish commentary, with tech and financial sectors leading gains.",
    source: "Bloomberg",
    url: "https://bloomberg.com",
    timestamp: new Date(Date.now() - 240 * 60000).toISOString(),
    sentiment: "positive",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=200"
  },
  {
    id: "mock_news_5",
    ticker: "QQQ",
    headline: "Nasdaq-100 Surges as Tech Stocks Celebrate Better Economic Data",
    summary: "The Nasdaq-100 index jumps to new highs as better-than-expected economic data boosts investor confidence. Technology stocks, which dominate the index, lead the advance with mega-cap gains outpacing the broader market.",
    source: "CNBC",
    url: "https://cnbc.com",
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
    sentiment: "positive",
    image: "https://images.unsplash.com/photo-1620714223084-81342ee5ff30?w=200"
  },
  {
    id: "mock_news_6",
    ticker: "ONDS",
    headline: "Yields Flatten as Bond Market Reassesses Economic Outlook",
    summary: "The bond market shows mixed signals as investors reassess inflation expectations and Federal Reserve policy trajectory. Yield curve remains relatively flat, suggesting moderate economic growth ahead.",
    source: "Financial Times",
    url: "https://ft.com",
    timestamp: new Date(Date.now() - 300 * 60000).toISOString(),
    sentiment: "neutral",
    image: "https://images.unsplash.com/photo-1579621970563-430f63602d4b?w=200"
  }
];
