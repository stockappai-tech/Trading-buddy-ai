"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Sparkles, Waves } from "lucide-react";

import { VoiceCommandButton } from "@/components/voice/VoiceCommandButton";
import { processTranscript } from "@/lib/voice/processTranscript";
import type {
  BrowserSpeechRecognition,
  BrowserSpeechRecognitionEvent,
  BrowserSpeechRecognitionErrorEvent,
  VoiceCommandStatus,
  VoiceTranscriptProcessingResult
} from "@/lib/voice/types";

type VoiceTranscriptInputProps = {
  onProcessed?: (result: VoiceTranscriptProcessingResult) => void | Promise<void>;
};

export function VoiceTranscriptInput({ onProcessed }: VoiceTranscriptInputProps) {
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<VoiceCommandStatus>("idle");
  const [lastResult, setLastResult] = useState<VoiceTranscriptProcessingResult | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const SpeechRecognitionConstructor = useMemo(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
  }, []);

  useEffect(() => {
    if (!SpeechRecognitionConstructor) {
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
      let nextTranscript = "";

      for (let index = 0; index < event.results.length; index += 1) {
        nextTranscript += event.results[index][0].transcript;
      }

      setTranscript(nextTranscript.trim());
    };

    recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
      setStatus("error");

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setVoiceError(
          "Microphone permission was denied. Allow microphone access in your browser site settings, then reload and try again."
        );
        return;
      }

      if (event.error === "audio-capture") {
        setVoiceError(
          "No microphone was detected. Check your input device and browser microphone permission."
        );
        return;
      }

      if (event.error === "no-speech") {
        setVoiceError("No speech was detected. Try again and speak clearly after tapping the mic.");
        return;
      }

      setVoiceError(event.message ?? `Microphone error: ${event.error}`);
    };

    recognition.onend = () => {
      setStatus((current) => (current === "processing" ? current : "idle"));
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [SpeechRecognitionConstructor]);

  async function handleProcess() {
    if (!transcript.trim()) {
      return;
    }

    try {
      setStatus("processing");
      setVoiceError(null);
      const result = await processTranscript({
        transcript,
        source: status === "listening" ? "voice" : "manual"
      });
      setLastResult(result);
      await onProcessed?.(result);
      setStatus("idle");
    } catch {
      setStatus("error");
      setVoiceError("Transcript processing failed.");
    }
  }

  function handleVoiceToggle() {
    if (!recognitionRef.current) {
      setVoiceError("Speech recognition is not supported in this browser.");
      setStatus("error");
      return;
    }

    if (status === "listening") {
      recognitionRef.current.stop();
      setStatus("idle");
      return;
    }

    setVoiceError(null);
    setTranscript("");
    setStatus("listening");
    recognitionRef.current.start();
  }

  const parserTypeLabel = lastResult?.parserResult.type
    ? lastResult.parserResult.type.replaceAll("_", " ")
    : null;

  const parserPayload = lastResult?.parserResult.payload;

  return (
    <section
      id="voice-capture"
      className="rounded-3xl border border-border bg-panel p-5 shadow-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Voice transcript flow</h2>
          <p className="mt-1 text-sm text-muted">
            Voice capture is enabled when browser speech recognition is available. Manual transcript text uses the same parser path.
          </p>
        </div>
        <VoiceCommandButton
          status={status}
          disabled={status === "processing"}
          onClick={handleVoiceToggle}
        />
      </div>

      {voiceError ? (
        <div className="mt-3 rounded-2xl border border-chartNegative/20 bg-chartNegative/10 p-4">
          <p className="text-sm font-medium text-chartNegative">Voice capture unavailable</p>
          <p className="mt-2 text-sm leading-6 text-muted">{voiceError}</p>
          <div className="mt-3 text-xs leading-5 text-muted">
            Fallback: paste the transcript below and use <span className="text-foreground">Process transcript</span>.
          </div>
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
        <textarea
          value={transcript}
          onChange={(event) => setTranscript(event.target.value)}
          placeholder="Paste or simulate a transcript, for example: Move stop to break even"
          className="min-h-28 w-full rounded-2xl border border-border bg-panelElevated px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
        />

        <div className="flex justify-end gap-2">
          {status === "listening" ? (
            <button
              type="button"
              onClick={() => {
                recognitionRef.current?.stop();
                setStatus("idle");
              }}
              className="inline-flex h-10 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-accent/30 hover:bg-accent/10 hover:text-accent"
            >
              Stop listening
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleProcess}
            disabled={!transcript.trim() || status === "processing"}
            className="inline-flex h-10 items-center justify-center rounded-2xl bg-accent px-4 text-sm font-semibold text-accentForeground transition-opacity hover:opacity-90"
          >
            {status === "processing" ? "Processing..." : "Process transcript"}
          </button>
        </div>
      </div>

      {lastResult ? (
        <div className="mt-5 rounded-2xl border border-border bg-panelElevated p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Transcript preview</p>
              <h3 className="mt-2 text-base font-semibold text-foreground">
                {parserTypeLabel ? `Detected ${parserTypeLabel}` : "No parser match"}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 uppercase tracking-[0.18em]">
                {lastResult.source}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 uppercase tracking-[0.18em]">
                {lastResult.parserResult.confidence} confidence
              </span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-panel px-4 py-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted">
                <Mic className="h-3.5 w-3.5" />
                Original
              </div>
              <p className="mt-2 text-sm leading-6 text-foreground">{lastResult.transcript}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-panel px-4 py-3 md:col-span-2">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted">
                <Waves className="h-3.5 w-3.5" />
                Normalized text
              </div>
              <p className="mt-2 text-sm leading-6 text-foreground">{lastResult.normalizedTranscript}</p>
            </div>
          </div>

          {parserPayload ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-panel px-4 py-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted">
                <Sparkles className="h-3.5 w-3.5" />
                Parsed fields
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {Object.entries(parserPayload).map(([key, value]) => (
                  <div key={key} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                      {key.replaceAll(/([A-Z])/g, " $1").trim()}
                    </p>
                    <p className="mt-2 text-sm font-medium text-foreground">
                      {typeof value === "string" || typeof value === "number"
                        ? String(value)
                        : JSON.stringify(value)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {lastResult.parserResult.type === null ? (
            <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
              {lastResult.parserResult.reason}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
