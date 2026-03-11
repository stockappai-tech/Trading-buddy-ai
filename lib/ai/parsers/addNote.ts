import type { TradeMessageParser } from "@/lib/ai/types";
import { normalizeInput } from "@/lib/ai/parsers/utils";

export const parseAddNote: TradeMessageParser = (input) => {
  const normalizedText = normalizeInput(input);

  const noteSignals = [
    /\bmarket feels\b/i,
    /\bmomentum looks\b/i,
    /\bsetup feels\b/i,
    /\bi chased\b/i,
    /\bi should have\b/i,
    /\blooks weak\b/i,
    /\blooks strong\b/i
  ];

  if (!noteSignals.some((pattern) => pattern.test(normalizedText))) {
    return null;
  }

  let noteType: "during_trade_note" | "market_observation" | "discipline_note" =
    "during_trade_note";

  if (/\bmarket\b/i.test(normalizedText)) {
    noteType = "market_observation";
  }

  if (/\bshould have\b/i.test(normalizedText) || /\bchased\b/i.test(normalizedText)) {
    noteType = "discipline_note";
  }

  return {
    type: "add_note",
    confidence: "medium",
    normalizedText,
    payload: {
      noteType,
      content: normalizedText
    }
  };
};
