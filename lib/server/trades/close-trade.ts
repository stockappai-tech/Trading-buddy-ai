import { Prisma, TradeEventType, type Trade } from "@prisma/client";
import { z } from "zod";

import { withDb } from "@/lib/server/db";
import { createTradeEvent } from "@/lib/trades/events";
import { closeTradeRequestSchema } from "@/lib/validators/trade";

const tradeIdSchema = z.string().uuid("Trade ID must be a valid UUID.");

export type CloseTradeResult = {
  trade: Trade;
};

export function parseTradeId(tradeId: string) {
  return tradeIdSchema.safeParse(tradeId);
}

function toNumber(value: Prisma.Decimal | null) {
  return value === null ? null : Number(value);
}

function calculateRealizedPnl(
  trade: Trade,
  averageExitPrice: number | null,
  explicitRealizedPnl: number | null | undefined
) {
  if (explicitRealizedPnl !== undefined) {
    return explicitRealizedPnl;
  }

  const entry = toNumber(trade.averageEntryPrice) ?? toNumber(trade.actualEntry) ?? toNumber(trade.plannedEntry);
  const exit = averageExitPrice;
  const shares = toNumber(trade.sharesFilled);

  if (entry === null || exit === null || shares === null) {
    return null;
  }

  if (trade.side === "long") {
    return Number(((exit - entry) * shares).toFixed(2));
  }

  return Number(((entry - exit) * shares).toFixed(2));
}

export async function closeTradeForUser(
  userId: string,
  tradeId: string,
  payload: unknown
): Promise<CloseTradeResult> {
  const parsed = closeTradeRequestSchema.safeParse(payload);

  if (!parsed.success) {
    throw new CloseTradeValidationError(parsed.error.flatten());
  }

  return withDb(async (db) => {
    const existingTrade = await db.trade.findFirst({
      where: {
        id: tradeId,
        userId
      }
    });

    if (!existingTrade) {
      throw new TradeToCloseNotFoundError();
    }

    const averageExitPrice =
      parsed.data.averageExitPrice ?? parsed.data.exitPrice ?? null;
    const realizedPnl = calculateRealizedPnl(
      existingTrade,
      averageExitPrice,
      parsed.data.realizedPnl
    );
    const closedAt = parsed.data.closedAt ? new Date(parsed.data.closedAt) : new Date();

    const updateData: Prisma.TradeUpdateInput = {
      status: "closed",
      closedAt,
      averageExitPrice,
      realizedPnl,
      exitReason: parsed.data.exitReason ?? existingTrade.exitReason
    };

    const trade = await db.$transaction(async (tx) => {
      const updatedTrade = await tx.trade.update({
        where: {
          id: tradeId
        },
        data: updateData
      });

      await createTradeEvent(tx, {
        tradeId,
        eventType: TradeEventType.FULL_EXIT,
        price: averageExitPrice,
        shares: existingTrade.sharesFilled,
        note: parsed.data.exitReason ?? null
      });

      return updatedTrade;
    });

    return { trade };
  });
}

export class CloseTradeValidationError extends Error {
  constructor(
    public readonly details: ReturnType<z.ZodError["flatten"]>
  ) {
    super("Invalid close trade payload");
    this.name = "CloseTradeValidationError";
  }
}

export class TradeToCloseNotFoundError extends Error {
  constructor() {
    super("Trade not found");
    this.name = "TradeToCloseNotFoundError";
  }
}
