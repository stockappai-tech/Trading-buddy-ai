import type { TradeMessageParser } from "@/lib/ai/types";
import { extractNumberAfterKeyword, extractShares, normalizeInput } from "@/lib/ai/parsers/utils";

export const parsePartialExit: TradeMessageParser = (input) => {
  const normalizedText = normalizeInput(input);

  const isPartial =
    /\bsold half\b/i.test(normalizedText) ||
    /\btaking half off\b/i.test(normalizedText) ||
    /\bpartial exit\b/i.test(normalizedText) ||
    /\btrim(med)?\b/i.test(normalizedText);

  if (!isPartial) {
    return null;
  }

  return {
    type: "partial_exit",
    confidence: "high",
    normalizedText,
    payload: {
      price: extractNumberAfterKeyword(normalizedText, ["at"]),
      shares: extractShares(normalizedText),
      fraction: /\bhalf\b/i.test(normalizedText) ? "half" : undefined,
      note: normalizedText
    }
  };
};
