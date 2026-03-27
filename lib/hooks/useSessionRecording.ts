"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { processSessionTranscript } from "@/lib/ai/processSessionTranscript";
import type {
  BrowserSpeechRecognition,
  BrowserSpeechRecognitionEvent,
  BrowserSpeechRecognitionErrorEvent,
  SessionProcessingResult,
} from "@/lib/voice/types";

type RecordingStatus = "idle" | "recording" | "processing" | "completed" | "error";

interface UseSessionRecordingOptions {
  userId: string;
  coachPersona?: string;
  sessionsCount: number;
  dailyGoals: { maxTrades: number; profitTarget: number; maxLoss: number };
}

export function useSessionRecording({
  userId,
  coachPersona,
  sessionsCount,
  dailyGoals,
}: UseSessionRecordingOptions) {
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [sessionResult, setSessionResult] = useState<SessionProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const fullTranscriptRef = useRef("");

  const SpeechRecognitionConstructor = useMemo(() => {
    if (typeof window === "undefined") return null;
    return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
  }, []);

  useEffect(() => {
    if (!SpeechRecognitionConstructor) return;

    const recognition = new SpeechRecognitionConstructor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
      let interimTranscript = "";
      let finalTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const part = result[0].transcript;
        if (result.isFinal) {
          finalTranscript += part;
        } else {
          interimTranscript += part;
        }
      }
      if (finalTranscript) {
        fullTranscriptRef.current += finalTranscript;
      }
      setTranscript(fullTranscriptRef.current + interimTranscript);
    };

    recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
      setStatus("error");
      setError(
        event.error === "not-allowed"
          ? "Microphone permission denied. Please allow access and reload."
          : `Recording error: ${event.error}`
      );
    };

    recognition.onend = () => {
      setStatus((prev) => {
        if (prev === "recording") {
          setTimeout(() => {
            if (recognitionRef.current) {
              try { recognitionRef.current.start(); } catch {}
            }
          }, 100);
        }
        return prev;
      });
    };

    recognitionRef.current = recognition;
    return () => { recognition.stop(); };
  }, [SpeechRecognitionConstructor]);

  const startRecording = useCallback(() => {
    if (!recognitionRef.current) {
      setError("Speech recognition not supported in this browser.");
      setStatus("error");
      return;
    }
    setError(null);
    setTranscript("");
    fullTranscriptRef.current = "";
    setSessionResult(null);
    setStatus("recording");
    recognitionRef.current.start();
  }, []);

  const stopRecording = useCallback(async () => {
    recognitionRef.current?.stop();
    setStatus("processing");

    try {
      const result = await processSessionTranscript(fullTranscriptRef.current);
      setSessionResult(result);
      setStatus("completed");

      // Save session
      try {
        await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            coachPersona,
            transcript: result.transcript,
            extractedData: result.extractedData,
            summary: result.summary,
            conclusions: result.conclusions,
            dailyGoals,
            previousSessionsCount: sessionsCount,
          }),
        });
      } catch {}

      // Save insights
      if (result.conclusions.length > 0) {
        try {
          await fetch("/api/insights", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId,
              coachPersona,
              conclusions: result.conclusions,
              sessionId: `session_${Date.now()}`,
            }),
          });
        } catch {}
      }
    } catch {
      setError("Failed to process session transcript.");
      setStatus("error");
    }
  }, [userId, coachPersona, dailyGoals, sessionsCount]);

  return {
    transcript,
    status,
    sessionResult,
    setSessionResult,
    error,
    startRecording,
    stopRecording,
  };
}
