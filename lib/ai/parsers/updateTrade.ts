import type { TradeMessageParser } from "@/lib/ai/types";
import {
  extractEntryPrice,
  extractShares,
  extractStopLoss,
  extractTakeProfit,
  normalizeInput
} from "@/lib/ai/parsers/utils";

export const parseUpdateTrade: TradeMessageParser = (input) => {
  const normalizedText = normalizeInput(input);

  const isUpdateIntent =
    /\bmove stop\b/i.test(normalizedText) ||
    /\bchange(d)? target\b/i.test(normalizedText) ||
    /\badd(ed)?\b/i.test(normalizedText) ||
    /\breduce(d)?\b/i.test(normalizedText) ||
    /\bbreak even\b/i.test(normalizedText);

  if (!isUpdateIntent) {
    return null;
  }

  const shares = extractShares(normalizedText);
  const stopLoss = /\bbreak even\b/i.test(normalizedText)
    ? "break_even"
    : extractStopLoss(normalizedText);

  return {
    type: "update_trade",
    confidence: "high",
    normalizedText,
    payload: {
      actualEntry: extractEntryPrice(normalizedText),
      stopLoss,
      takeProfit: extractTakeProfit(normalizedText),
      sharesFilled: shares,
      note: normalizedText
    }
  };
};
