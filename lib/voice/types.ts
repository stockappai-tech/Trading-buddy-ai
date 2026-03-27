import type { TradeMessageParseResult } from "@/lib/ai/types";

export type VoiceCommandStatus = "idle" | "listening" | "processing" | "error";

export type VoiceTranscriptInput = {
  transcript: string;
  source?: "manual" | "voice";
  receivedAt?: string;
};

export type VoiceTranscriptProcessingResult = {
  transcript: string;
  normalizedTranscript: string;
  parserResult: TradeMessageParseResult;
  source: "manual" | "voice";
  receivedAt: string;
};

export type BrowserSpeechRecognitionResult = {
  0: {
    transcript: string;
  };
  isFinal: boolean;
  length: number;
};

export type BrowserSpeechRecognitionEvent = Event & {
  results: {
    [index: number]: BrowserSpeechRecognitionResult;
    length: number;
  };
};

export type BrowserSpeechRecognitionErrorEvent = Event & {
  error: string;
  message?: string;
};

export interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart?: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

export type SessionProcessingResult = {
  transcript: string;
  extractedData: {
    trades?: Array<{
      ticker?: string;
      action?: string;
      price?: number;
      buyPrice?: number;
      sellPrice?: number;
      stopLoss?: number;
      takeProfit?: number;
      pnl?: number;
      confidence?: number;
    }>;
    emotions?: string[];
    notes?: string[];
  };
  summary: string;
  conclusions: string[];
  markdownDebrief?: string;
  overallEmotion?: string;
  totalPnl?: number;
};

export type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  }
}
