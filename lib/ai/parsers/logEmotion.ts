import type { TradeMessageParser } from "@/lib/ai/types";
import {
  extractEmotion,
  inferEmotionStage,
  normalizeInput
} from "@/lib/ai/parsers/utils";

export const parseLogEmotion: TradeMessageParser = (input) => {
  const normalizedText = normalizeInput(input);
  const emotion = extractEmotion(normalizedText);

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
