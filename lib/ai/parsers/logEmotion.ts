import type { TradeMessageParser } from "@/lib/ai/types";
import {
  extractEmotion,
  extractEntryPrice,
  extractSide,
  extractStopLoss,
  extractTakeProfit,
  extractTicker,
  inferEmotionStage,
  normalizeInput
} from "@/lib/ai/parsers/utils";

export const parseLogEmotion: TradeMessageParser = (input) => {
  const normalizedText = normalizeInput(input);
  const emotion = extractEmotion(normalizedText);
  const looksLikeTrade = Boolean(
    extractTicker(normalizedText) &&
      (extractSide(normalizedText) ||
        extractEntryPrice(normalizedText) !== undefined ||
        extractStopLoss(normalizedText) !== undefined ||
        extractTakeProfit(normalizedText) !== undefined)
  );

  if (looksLikeTrade) {
    return null;
  }

  if (!emotion && !/\bfeeling\b/i.test(normalizedText)) {
    return null;
  }

  return {
    type: "log_emotion",
    confidence: emotion ? "high" : "medium",
    normalizedText,
    payload: {
      stage: inferEmotionStage(normalizedText),
      emotionLabel: emotion ?? normalizedText,
      sourceText: normalizedText
    }
  };
};
