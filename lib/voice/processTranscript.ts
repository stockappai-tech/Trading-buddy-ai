import { parseTradeMessage } from "@/lib/ai/parseTradeMessage";
import type {
  VoiceTranscriptInput,
  VoiceTranscriptProcessingResult
} from "@/lib/voice/types";

export async function processTranscript(
  input: VoiceTranscriptInput
): Promise<VoiceTranscriptProcessingResult> {
  const transcript = input.transcript.trim();
  const parserResult = parseTradeMessage(transcript);

  return {
    transcript,
    normalizedTranscript: parserResult.normalizedText,
    parserResult,
    source: input.source ?? "manual",
    receivedAt: input.receivedAt ?? new Date().toISOString()
  };
}
