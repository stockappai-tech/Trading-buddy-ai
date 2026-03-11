"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Parser result</p>
          <pre className="mt-3 overflow-x-auto text-xs text-foreground">
            {JSON.stringify(lastResult, null, 2)}
          </pre>
        </div>
      ) : null}
    </section>
  );
}
