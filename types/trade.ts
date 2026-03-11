import type { z } from "zod";

import type {
  addTradeNoteSchema,
  closeTradeSchema,
  createTradeSchema,
  logEmotionSchema,
  partialExitSchema,
  updateTradeSchema
} from "@/lib/validators/trade";

export type TradeSide = "long" | "short";
export type TradeStatus = "planned" | "open" | "closed" | "canceled";
export type EmotionStage = "pre" | "during" | "post";
export type TradeNoteType =
  | "pre_trade_note"
  | "live_trade_note"
  | "post_trade_note"
  | "market_note"
  | "discipline_note"
  | "setup_note";

export type CreateTradeInput = z.infer<typeof createTradeSchema>;
export type UpdateTradeInput = z.infer<typeof updateTradeSchema>;
export type AddTradeNoteInput = z.infer<typeof addTradeNoteSchema>;
export type LogEmotionInput = z.infer<typeof logEmotionSchema>;
export type PartialExitInput = z.infer<typeof partialExitSchema>;
export type CloseTradeInput = z.infer<typeof closeTradeSchema>;

export type TradeCardItem = {
  id: string;
  ticker: string;
  side: string;
  strategy: string;
  status: string;
  entry: string;
  stopLoss: string;
  takeProfit: string;
  emotion: string;
};

export type ActiveTrade = {
  id: string;
  ticker: string;
  side: TradeSide;
  strategy: string;
  status: "open";
  actualEntry: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  sharesFilled: number | null;
  marketCondition?: string | null;
  entryReason?: string | null;
  currentEmotion?: string | null;
  updatedAtLabel?: string;
};
