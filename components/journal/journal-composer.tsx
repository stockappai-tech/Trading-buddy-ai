"use client";

import { useState } from "react";

import {
  TradeForm,
  type TradeFormValues,
} from "@/components/journal/trade-form";
import { VoiceTranscriptInput } from "@/components/voice/VoiceTranscriptInput";
import type { TradeMessageParseResult } from "@/lib/ai/types";
import type { VoiceTranscriptProcessingResult } from "@/lib/voice/types";

function buildMarketConditionFromEmotion(
  parserResult: TradeMessageParseResult
): string | undefined {
  if (parserResult.type !== "log_emotion") {
    return undefined;
  }

  const intensityText =
    typeof parserResult.payload.intensity === "number"
      ? `, intensity ${parserResult.payload.intensity}/10`
      : "";

  return `${parserResult.payload.stage} trade emotion: ${parserResult.payload.emotionLabel}${intensityText}`;
}

function mapResultToTradeFormValues(
  result: VoiceTranscriptProcessingResult
): Partial<TradeFormValues> {
  const parserResult = result.parserResult;

  switch (parserResult.type) {
    case "create_trade":
      return {
        ticker: parserResult.payload.ticker,
        side: parserResult.payload.side,
        strategy: parserResult.payload.strategy,
        plannedEntry: parserResult.payload.plannedEntry,
        actualEntry: parserResult.payload.actualEntry,
        stopLoss: parserResult.payload.stopLoss,
        takeProfit: parserResult.payload.takeProfit,
        sharesFilled: parserResult.payload.sharesFilled,
        entryReason: parserResult.payload.entryReason,
        marketCondition: parserResult.payload.marketCondition,
      };
    case "update_trade":
      return {
        actualEntry: parserResult.payload.actualEntry,
        stopLoss:
          typeof parserResult.payload.stopLoss === "number"
            ? parserResult.payload.stopLoss
            : undefined,
        takeProfit: parserResult.payload.takeProfit,
        sharesFilled: parserResult.payload.sharesFilled,
        entryReason:
          parserResult.payload.entryReason || parserResult.payload.note || undefined,
        marketCondition: parserResult.payload.marketCondition,
      };
    case "add_note":
      return {
        entryReason: parserResult.payload.content,
      };
    case "log_emotion":
      return {
        emotion: parserResult.payload.emotionLabel,
        marketCondition: buildMarketConditionFromEmotion(parserResult),
      };
    case "partial_exit":
      return {
        takeProfit: parserResult.payload.price,
        sharesFilled: parserResult.payload.shares,
        entryReason: parserResult.payload.note,
      };
    case "close_trade":
      return {
        takeProfit: parserResult.payload.averageExitPrice,
        entryReason: parserResult.payload.exitReason,
      };
    case null:
    default:
      return {};
  }
}

export function JournalComposer() {
  const [prefill, setPrefill] = useState<Partial<TradeFormValues> | null>(null);
  const [prefillLabel, setPrefillLabel] = useState<string | null>(null);
  const [lastProcessedResult, setLastProcessedResult] =
    useState<VoiceTranscriptProcessingResult | null>(null);

  async function handleProcessed(result: VoiceTranscriptProcessingResult) {
    const nextPrefill = mapResultToTradeFormValues(result);
    setLastProcessedResult(result);
    setPrefill(nextPrefill);
    setPrefillLabel(
      result.parserResult.type
        ? `Auto-filled from ${result.parserResult.type.replaceAll("_", " ")}`
        : "Transcript processed with no direct form match"
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-border bg-panelElevated p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Voice example</p>
        <p className="mt-3 text-sm leading-6 text-foreground">
          Long NVDA, 200 shares, entry 482.50, stop 479, target 488. Opening range breakout. Feeling calm and focused.
        </p>
        <p className="mt-2 text-xs leading-5 text-muted">
          The parser will try to extract the action, ticker, prices, size, and emotion from plain language.
        </p>
      </div>
      <VoiceTranscriptInput onProcessed={handleProcessed} />
      <TradeForm
        prefill={prefill}
        prefillLabel={prefillLabel}
        processedResult={lastProcessedResult}
      />
    </div>
  );
}
