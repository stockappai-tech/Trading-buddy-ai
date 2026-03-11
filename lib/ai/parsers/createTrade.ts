import type { TradeMessageParser } from "@/lib/ai/types";
import {
  extractEntryPrice,
  extractShares,
  extractSide,
  extractStopLoss,
  extractStrategy,
  extractTakeProfit,
  extractTicker,
  normalizeInput
} from "@/lib/ai/parsers/utils";

export const parseCreateTrade: TradeMessageParser = (input) => {
  const normalizedText = normalizeInput(input);
  const lowered = normalizedText.toLowerCase();

  const side = extractSide(normalizedText);
  const ticker = extractTicker(normalizedText);

  const isCreateIntent =
    Boolean(side && ticker) ||
    /\bwatching\b/i.test(normalizedText) ||
    /\bentering\b/i.test(normalizedText) ||
    /\bentry\b/i.test(normalizedText);

  if (!isCreateIntent) {
    return null;
  }

  const entry = extractEntryPrice(normalizedText);

  return {
    type: "create_trade",
    confidence: side && ticker ? "high" : "medium",
    normalizedText,
    payload: {
      ticker,
      side,
      strategy: extractStrategy(normalizedText),
      plannedEntry: /\bwatching\b/i.test(normalizedText) ? entry : undefined,
      actualEntry: /\b(at|entered|entering|long|short)\b/i.test(lowered) ? entry : undefined,
      stopLoss: extractStopLoss(normalizedText),
      takeProfit: extractTakeProfit(normalizedText),
      sharesFilled: extractShares(normalizedText),
      entryReason: extractStrategy(normalizedText),
      status: /\bwatching\b/i.test(normalizedText) ? "planned" : "open"
    }
  };
};
