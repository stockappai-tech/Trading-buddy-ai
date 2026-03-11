import type { Trade } from "@prisma/client";
import { z } from "zod";

import { withDb } from "@/lib/server/db";
import { createTradeRequestSchema, tradeStatusSchema } from "@/lib/validators/trade";

const userIdHeaderSchema = z.string().uuid("x-user-id header must be a valid UUID.");

export type CreateTradeResult = {
  trade: Trade;
};

export function getRequestUserId(headers: Headers) {
  const userId = headers.get("x-user-id");
  return userIdHeaderSchema.safeParse(userId);
}

export async function createTradeForUser(userId: string, payload: unknown): Promise<CreateTradeResult> {
  const parsed = createTradeRequestSchema.safeParse(payload);

  if (!parsed.success) {
    throw new CreateTradeValidationError(parsed.error.flatten());
  }

  const input = parsed.data;
  const status = input.status ?? tradeStatusSchema.enum.planned;
  const openedAt = status === tradeStatusSchema.enum.open ? new Date() : null;

  const trade = await withDb((db) =>
    db.trade.create({
      data: {
        userId,
        ticker: input.ticker,
        side: input.side,
        status,
        strategy: input.strategy ?? null,
        plannedEntry: input.plannedEntry ?? null,
        actualEntry: input.actualEntry ?? null,
        stopLoss: input.stopLoss ?? null,
        takeProfit: input.takeProfit ?? null,
        sharesFilled: input.sharesFilled ?? null,
        entryReason: input.entryReason ?? null,
        marketCondition: input.marketCondition ?? null,
        openedAt
      }
    })
  );

  return { trade };
}

export class CreateTradeValidationError extends Error {
  constructor(
    public readonly details: ReturnType<z.ZodError["flatten"]>
  ) {
    super("Invalid trade payload");
    this.name = "CreateTradeValidationError";
  }
}
