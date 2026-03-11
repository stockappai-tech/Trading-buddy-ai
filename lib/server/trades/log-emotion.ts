import type { EmotionLog } from "@prisma/client";
import { z } from "zod";

import { withDb } from "@/lib/server/db";
import { logEmotionRequestSchema } from "@/lib/validators/trade";

const tradeIdSchema = z.string().uuid("Trade ID must be a valid UUID.");

export type LogEmotionResult = {
  emotionLog: EmotionLog;
};

export function parseTradeId(tradeId: string) {
  return tradeIdSchema.safeParse(tradeId);
}

export async function logEmotionForUser(
  userId: string,
  tradeId: string,
  payload: unknown
): Promise<LogEmotionResult> {
  const parsed = logEmotionRequestSchema.safeParse(payload);

  if (!parsed.success) {
    throw new LogEmotionValidationError(parsed.error.flatten());
  }

  return withDb(async (db) => {
    const trade = await db.trade.findFirst({
      where: {
        id: tradeId,
        userId
      },
      select: {
        id: true
      }
    });

    if (!trade) {
      throw new TradeForEmotionNotFoundError();
    }

    const emotionLog = await db.emotionLog.create({
      data: {
        tradeId,
        stage: parsed.data.stage,
        emotionLabel: parsed.data.emotionLabel,
        intensity: parsed.data.intensity ?? null,
        sourceText: parsed.data.sourceText ?? null
      }
    });

    return { emotionLog };
  });
}

export class LogEmotionValidationError extends Error {
  constructor(
    public readonly details: ReturnType<z.ZodError["flatten"]>
  ) {
    super("Invalid emotion log payload");
    this.name = "LogEmotionValidationError";
  }
}

export class TradeForEmotionNotFoundError extends Error {
  constructor() {
    super("Trade not found");
    this.name = "TradeForEmotionNotFoundError";
  }
}
