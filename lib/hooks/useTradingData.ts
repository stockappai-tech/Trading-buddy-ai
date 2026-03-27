// Hook to provide trading data including sessions and trades
// Connects to the trading database/API

export interface TradingSession {
  id: string;
  userId: string;
  date: string;
  transcript: string;
  summary: string;
  tradesCount: number;
  totalPnL: number;
  emotionalState?: string;
}

export interface TradingStats {
  totalTrades: number;
  winRate: number;
  totalPnL: number;
  bestDay: number;
  worstDay: number;
  averageWin: number;
  averageLoss: number;
}

export function useTradingData() {
  // Mock data - in production, fetch from API
  const sessions: TradingSession[] = [
    {
      id: "session_1",
      userId: "user_123",
      date: new Date().toISOString(),
      transcript: "Started the day strong...",
      summary: "Good day with 3 winning trades",
      tradesCount: 3,
      totalPnL: 450,
      emotionalState: "confident"
    }
  ];

  const stats: TradingStats = {
    totalTrades: 42,
    winRate: 64,
    totalPnL: 5230,
    bestDay: 1200,
    worstDay: -500,
    averageWin: 245,
    averageLoss: -180
  };

  const isLoading = false;

  const refetchSessions = async () => {
    // Refetch sessions from API
    console.log("Refetching trading sessions...");
  };

  return {
    sessions,
    stats,
    isLoading,
    refetchSessions
  };
}
