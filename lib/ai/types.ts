export type TradeMessageType =
  | "create_trade"
  | "update_trade"
  | "add_note"
  | "log_emotion"
  | "partial_exit"
  | "close_trade";

export type ParsedCreateTradePayload = {
  ticker?: string;
  side?: "long" | "short";
  strategy?: string;
  plannedEntry?: number;
  actualEntry?: number;
  stopLoss?: number;
  takeProfit?: number;
  sharesFilled?: number;
  entryReason?: string;
  marketCondition?: string;
  status?: "planned" | "open";
};

export type ParsedUpdateTradePayload = {
  actualEntry?: number;
  stopLoss?: number | "break_even";
  takeProfit?: number;
  sharesFilled?: number;
  status?: "open" | "closed";
  marketCondition?: string;
  entryReason?: string;
  exitReason?: string;
  note?: string;
};

export type ParsedAddNotePayload = {
  noteType:
    | "pre_trade_note"
    | "during_trade_note"
    | "post_trade_note"
    | "market_observation"
    | "discipline_note";
  content: string;
};

export type ParsedLogEmotionPayload = {
  stage: "pre" | "during" | "post";
  emotionLabel: string;
  intensity?: number;
  sourceText: string;
};

export type ParsedPartialExitPayload = {
  price?: number;
  shares?: number;
  fraction?: "half";
  note?: string;
};

export type ParsedCloseTradePayload = {
  averageExitPrice?: number;
  exitReason?: string;
};

export type ParsedTradeMessage =
  | {
      type: "create_trade";
      confidence: "high" | "medium";
      payload: ParsedCreateTradePayload;
      normalizedText: string;
    }
  | {
      type: "update_trade";
      confidence: "high" | "medium";
      payload: ParsedUpdateTradePayload;
      normalizedText: string;
    }
  | {
      type: "add_note";
      confidence: "medium";
      payload: ParsedAddNotePayload;
      normalizedText: string;
    }
  | {
      type: "log_emotion";
      confidence: "high" | "medium";
      payload: ParsedLogEmotionPayload;
      normalizedText: string;
    }
  | {
      type: "partial_exit";
      confidence: "high" | "medium";
      payload: ParsedPartialExitPayload;
      normalizedText: string;
    }
  | {
      type: "close_trade";
      confidence: "high" | "medium";
      payload: ParsedCloseTradePayload;
      normalizedText: string;
    };

export type UnparsedTradeMessage = {
  type: null;
  confidence: "low";
  payload: null;
  normalizedText: string;
  reason: string;
};

export type TradeMessageParseResult = ParsedTradeMessage | UnparsedTradeMessage;

export type TradeMessageParser = (input: string) => TradeMessageParseResult | null;
