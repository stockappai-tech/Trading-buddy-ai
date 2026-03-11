import type { TradeCardItem } from "@/types/trade";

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
