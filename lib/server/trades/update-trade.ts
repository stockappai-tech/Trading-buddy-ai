import { Prisma, type Trade } from "@prisma/client";
import { z } from "zod";

import { withDb } from "@/lib/server/db";
import { buildTradeUpdateEvents, createTradeEvents } from "@/lib/trades/events";
import { updateTradeRequestSchema } from "@/lib/validators/trade";

const tradeIdSchema = z.string().uuid("Trade ID must be a valid UUID.");

export type UpdateTradeResult = {
  trade: Trade;
};

export function parseTradeId(tradeId: string) {
  return tradeIdSchema.safeParse(tradeId);
}

export async function updateTradeForUser(
  userId: string,
  tradeId: string,
  payload: unknown
): Promise<UpdateTradeResult> {
  const parsed = updateTradeRequestSchema.safeParse(payload);

  if (!parsed.success) {
    throw new UpdateTradeValidationError(parsed.error.flatten());
  }

  const input = parsed.data;

  return withDb(async (db) => {
    const existingTrade = await db.trade.findFirst({
      where: {
        id: tradeId,
        userId
      }
    });

    if (!existingTrade) {
      throw new TradeNotFoundError();
    }

    const updateData: Prisma.TradeUpdateInput = {};

    if (input.actualEntry !== undefined) {
      updateData.actualEntry = input.actualEntry;
    }

    if (input.stopLoss !== undefined) {
      updateData.stopLoss = input.stopLoss;
    }

    if (input.takeProfit !== undefined) {
      updateData.takeProfit = input.takeProfit;
    }

    if (input.sharesFilled !== undefined) {
      updateData.sharesFilled = input.sharesFilled;
    }

    if (input.status !== undefined) {
      updateData.status = input.status;
      if (input.status === "open" && !existingTrade.openedAt) {
        updateData.openedAt = new Date();
      }
      if (input.status === "closed" && !existingTrade.closedAt) {
        updateData.closedAt = new Date();
      }
      if (input.status !== "closed" && existingTrade.closedAt) {
        updateData.closedAt = null;
      }
    }

    if (input.strategy !== undefined) {
      updateData.strategy = input.strategy;
    }

    if (input.marketCondition !== undefined) {
      updateData.marketCondition = input.marketCondition;
    }

    if (input.entryReason !== undefined) {
      updateData.entryReason = input.entryReason;
    }

    if (input.exitReason !== undefined) {
      updateData.exitReason = input.exitReason;
    }

    const trade = await db.$transaction(async (tx) => {
      const updatedTrade = await tx.trade.update({
        where: { id: tradeId },
        data: updateData
      });

      await createTradeEvents(tx, buildTradeUpdateEvents(existingTrade, input));

      if (input.note) {
        await tx.tradeNote.create({
          data: {
            tradeId,
            noteType: "live_trade_note",
            content: input.note
          }
        });
      }

      return updatedTrade;
    });

    return { trade };
  });
}

export class UpdateTradeValidationError extends Error {
  constructor(
    public readonly details: ReturnType<z.ZodError["flatten"]>
  ) {
    super("Invalid trade update payload");
    this.name = "UpdateTradeValidationError";
  }
}

export class TradeNotFoundError extends Error {
  constructor() {
    super("Trade not found");
    this.name = "TradeNotFoundError";
  }
}
