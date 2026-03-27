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
  const isWatching = /\bwatching\b/i.test(normalizedText);
  const hasPlannedEntryCue =
    isWatching || /\bplanned entry\b/i.test(normalizedText) || /\bplan(?:ned)?\b/i.test(normalizedText);
  const hasActualEntryCue =
    /\bactual entry\b/i.test(normalizedText) ||
    /\bentered\b/i.test(normalizedText) ||
    /\bfilled\b/i.test(normalizedText) ||
    /\b(?:long|short)\s+\d+(?:\.\d+)?\b/i.test(normalizedText) ||
    /\bat\s+\d+(?:\.\d+)?\b/i.test(normalizedText);

  const isCreateIntent =
    Boolean(side && ticker) ||
    isWatching ||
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
      plannedEntry: hasPlannedEntryCue ? entry : undefined,
      actualEntry:
        entry !== undefined && (hasActualEntryCue || (!hasPlannedEntryCue && Boolean(side)))
          ? entry
          : undefined,
      stopLoss: extractStopLoss(normalizedText),
      takeProfit: extractTakeProfit(normalizedText),
      sharesFilled: extractShares(normalizedText),
      entryReason: extractStrategy(normalizedText),
      status: isWatching ? "planned" : "open"
    }
  };
};
