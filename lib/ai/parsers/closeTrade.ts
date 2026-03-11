import type { TradeMessageParser } from "@/lib/ai/types";
import { extractNumberAfterKeyword, normalizeInput } from "@/lib/ai/parsers/utils";

export const parseCloseTrade: TradeMessageParser = (input) => {
  const normalizedText = normalizeInput(input);

  const isCloseIntent =
    /\bclosed\b/i.test(normalizedText) ||
    /\bfully out\b/i.test(normalizedText) ||
    /\bfull exit\b/i.test(normalizedText) ||
    /\bout of\b/i.test(normalizedText);

  if (!isCloseIntent) {
    return null;
  }

  return {
    type: "close_trade",
    confidence: "high",
    normalizedText,
    payload: {
      averageExitPrice: extractNumberAfterKeyword(normalizedText, ["at"]),
      exitReason: normalizedText
    }
  };
};
