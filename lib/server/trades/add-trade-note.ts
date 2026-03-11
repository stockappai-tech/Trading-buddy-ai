import type { TradeNote, TradeNoteType } from "@prisma/client";
import { z } from "zod";

import { withDb } from "@/lib/server/db";
import { addTradeNoteRequestSchema } from "@/lib/validators/trade";

const tradeIdSchema = z.string().uuid("Trade ID must be a valid UUID.");

const noteTypeMap: Record<
  z.infer<typeof addTradeNoteRequestSchema>["noteType"],
  TradeNoteType
> = {
  pre_trade_note: "pre_trade_note",
  during_trade_note: "live_trade_note",
  post_trade_note: "post_trade_note",
  market_observation: "market_note",
  discipline_note: "discipline_note"
};

export type AddTradeNoteResult = {
  note: TradeNote;
};

export function parseTradeId(tradeId: string) {
  return tradeIdSchema.safeParse(tradeId);
}

export async function addTradeNoteForUser(
  userId: string,
  tradeId: string,
  payload: unknown
): Promise<AddTradeNoteResult> {
  const parsed = addTradeNoteRequestSchema.safeParse(payload);

  if (!parsed.success) {
    throw new AddTradeNoteValidationError(parsed.error.flatten());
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
      throw new TradeForNoteNotFoundError();
    }

    const note = await db.tradeNote.create({
      data: {
        tradeId,
        noteType: noteTypeMap[parsed.data.noteType],
        content: parsed.data.content
      }
    });

    return { note };
  });
}

export class AddTradeNoteValidationError extends Error {
  constructor(
    public readonly details: ReturnType<z.ZodError["flatten"]>
  ) {
    super("Invalid trade note payload");
    this.name = "AddTradeNoteValidationError";
  }
}

export class TradeForNoteNotFoundError extends Error {
  constructor() {
    super("Trade not found");
    this.name = "TradeForNoteNotFoundError";
  }
}
