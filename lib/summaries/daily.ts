import { Prisma, type DailySummary, type Trade } from "@prisma/client";
import { z } from "zod";

import { withDb } from "@/lib/server/db";

export const generateDailySummaryInputSchema = z.object({
  userId: z.string().uuid("User ID must be a valid UUID."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format.")
});

export type GenerateDailySummaryInput = z.infer<typeof generateDailySummaryInputSchema>;

export type DailySummaryMetrics = {
  totalTrades: number;
  totalWinners: number;
  totalLosers: number;
  totalBreakeven: number;
  grossProfit: number;
  grossLoss: number;
  netPnl: number;
  winRate: number;
  averageWinner: number | null;
  averageLoser: number | null;
  bestTradeId: string | null;
  worstTradeId: string | null;
  keyStrength: string | null;
  keyMistake: string | null;
  aiSummaryText: string | null;
};

export type DailySummaryResult = {
  summary: DailySummary;
  metrics: DailySummaryMetrics;
};

function getDayRange(date: string) {
  const start = new Date(`${date}T00:00:00.000Z`);
  const end = new Date(`${date}T23:59:59.999Z`);
  return { start, end };
}

function decimalToNumber(value: Prisma.Decimal | null) {
  return value === null ? null : Number(value);
}

function roundCurrency(value: number) {
  return Number(value.toFixed(2));
}

function calculateMetrics(trades: Trade[]): DailySummaryMetrics {
  const pnlTrades = trades.map((trade) => ({
    trade,
    pnl: decimalToNumber(trade.realizedPnl)
  }));

  const winners = pnlTrades.filter((item) => (item.pnl ?? 0) > 0);
  const losers = pnlTrades.filter((item) => (item.pnl ?? 0) < 0);
  const breakeven = pnlTrades.filter((item) => (item.pnl ?? 0) === 0);

  const grossProfit = roundCurrency(
    winners.reduce((sum, item) => sum + (item.pnl ?? 0), 0)
  );
  const grossLoss = roundCurrency(
    losers.reduce((sum, item) => sum + Math.abs(item.pnl ?? 0), 0)
  );
  const netPnl = roundCurrency(
    pnlTrades.reduce((sum, item) => sum + (item.pnl ?? 0), 0)
  );

  const bestTrade = [...winners].sort((a, b) => (b.pnl ?? 0) - (a.pnl ?? 0))[0]?.trade ?? null;
  const worstTrade = [...losers].sort((a, b) => (a.pnl ?? 0) - (b.pnl ?? 0))[0]?.trade ?? null;

  return {
    totalTrades: trades.length,
    totalWinners: winners.length,
    totalLosers: losers.length,
    totalBreakeven: breakeven.length,
    grossProfit,
    grossLoss,
    netPnl,
    winRate: trades.length === 0 ? 0 : Number((winners.length / trades.length).toFixed(3)),
    averageWinner:
      winners.length === 0 ? null : roundCurrency(grossProfit / winners.length),
    averageLoser:
      losers.length === 0
        ? null
        : roundCurrency(
            losers.reduce((sum, item) => sum + Math.abs(item.pnl ?? 0), 0) / losers.length
          ),
    bestTradeId: bestTrade?.id ?? null,
    worstTradeId: worstTrade?.id ?? null,
    keyStrength: null,
    keyMistake: null,
    aiSummaryText: null
  };
}

export async function generateDailySummary(
  input: GenerateDailySummaryInput
): Promise<DailySummaryResult> {
  const parsed = generateDailySummaryInputSchema.safeParse(input);

  if (!parsed.success) {
    throw new GenerateDailySummaryValidationError(parsed.error.flatten());
  }

  const { start, end } = getDayRange(parsed.data.date);
  const summaryDate = new Date(`${parsed.data.date}T00:00:00.000Z`);

  return withDb(async (db) => {
    const trades = await db.trade.findMany({
      where: {
        userId: parsed.data.userId,
        status: "closed",
        closedAt: {
          gte: start,
          lte: end
        }
      },
      orderBy: {
        closedAt: "asc"
      }
    });

    const metrics = calculateMetrics(trades);

    const summary = await db.dailySummary.upsert({
      where: {
        userId_summaryDate: {
          userId: parsed.data.userId,
          summaryDate
        }
      },
      update: {
        totalTrades: metrics.totalTrades,
        totalWinners: metrics.totalWinners,
        totalLosers: metrics.totalLosers,
        totalBreakeven: metrics.totalBreakeven,
        grossProfit: metrics.grossProfit,
        grossLoss: metrics.grossLoss,
        netPnl: metrics.netPnl,
        winRate: metrics.winRate,
        averageWinner: metrics.averageWinner,
        averageLoser: metrics.averageLoser,
        bestTradeId: metrics.bestTradeId,
        worstTradeId: metrics.worstTradeId,
        keyStrength: metrics.keyStrength,
        keyMistake: metrics.keyMistake,
        aiSummaryText: metrics.aiSummaryText
      },
      create: {
        userId: parsed.data.userId,
        summaryDate,
        totalTrades: metrics.totalTrades,
        totalWinners: metrics.totalWinners,
        totalLosers: metrics.totalLosers,
        totalBreakeven: metrics.totalBreakeven,
        grossProfit: metrics.grossProfit,
        grossLoss: metrics.grossLoss,
        netPnl: metrics.netPnl,
        winRate: metrics.winRate,
        averageWinner: metrics.averageWinner,
        averageLoser: metrics.averageLoser,
        bestTradeId: metrics.bestTradeId,
        worstTradeId: metrics.worstTradeId,
        keyStrength: metrics.keyStrength,
        keyMistake: metrics.keyMistake,
        aiSummaryText: metrics.aiSummaryText
      }
    });

    return { summary, metrics };
  });
}

export class GenerateDailySummaryValidationError extends Error {
  constructor(
    public readonly details: ReturnType<z.ZodError["flatten"]>
  ) {
    super("Invalid daily summary input");
    this.name = "GenerateDailySummaryValidationError";
  }
}
