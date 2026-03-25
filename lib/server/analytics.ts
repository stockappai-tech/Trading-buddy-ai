import { withDb } from "@/lib/server/db";

/**
 * Analytical engine for daily/weekly/monthly trade summaries
 */
export class AnalyticsService {
  /**
   * Aggregates performance data for a user within a timeframe
   */
  static async getPerformanceMetrics(userId: string, startDate: Date, endDate: Date) {
    return withDb(async (db) => {
      const trades = await db.trade.findMany({
        where: {
          userId,
          openedAt: { gte: startDate, lte: endDate },
          status: 'closed'
        },
        include: { emotionLogs: true }
      });

      const netPnl = trades.reduce((acc, t) => acc + (Number(t.realizedPnl) || 0), 0);
      const winRate = trades.length > 0 
        ? (trades.filter(t => Number(t.realizedPnl) > 0).length / trades.length) * 100 
        : 0;

      return {
        totalTrades: trades.length,
        netPnl,
        winRate: winRate.toFixed(2),
        isChasing: trades.some(t => t.exitReason === 'chasing')
      };
    });
  }
}
