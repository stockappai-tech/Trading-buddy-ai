import type { TradeMessageParseResult, TradeMessageParser } from "@/lib/ai/types";
import { parseAddNote } from "@/lib/ai/parsers/addNote";
import { parseCloseTrade } from "@/lib/ai/parsers/closeTrade";
import { parseCreateTrade } from "@/lib/ai/parsers/createTrade";
import { parseLogEmotion } from "@/lib/ai/parsers/logEmotion";
import { parsePartialExit } from "@/lib/ai/parsers/partialExit";
import { parseUpdateTrade } from "@/lib/ai/parsers/updateTrade";
import { normalizeInput } from "@/lib/ai/parsers/utils";

const parsers: TradeMessageParser[] = [
  parsePartialExit,
  parseCloseTrade,
  parseUpdateTrade,
  parseCreateTrade,
  parseLogEmotion,
  parseAddNote
];

export function parseTradeMessage(input: string): TradeMessageParseResult {
  const normalizedText = normalizeInput(input);

  for (const parser of parsers) {
    const result = parser(normalizedText);
    if (result) {
      return result;
    }
  }

  return {
    type: null,
    confidence: "low",
    payload: null,
    normalizedText,
    reason: "No deterministic parser matched the message."
  };
}
