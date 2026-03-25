"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Square, Download, FileText } from "lucide-react";

import { processSessionTranscript } from "@/lib/ai/processSessionTranscript";
import { generateSessionReportPDF } from "@/lib/pdf/sessionReport";
import { DailyGoalsSection } from "@/components/live-session/DailyGoalsSection";
import { GoalsVsActual } from "@/components/live-session/GoalsVsActual";
import type {
  BrowserSpeechRecognition,
  BrowserSpeechRecognitionEvent,
  BrowserSpeechRecognitionErrorEvent,
  SessionProcessingResult
} from "@/lib/voice/types";

type RecordingStatus = "idle" | "recording" | "processing" | "completed" | "error";

interface DailyGoals {
  maxTrades: number;
  profitTarget: number;
}

export function LiveSessionRecorder() {
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [sessionResult, setSessionResult] = useState<SessionProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dailyGoals, setDailyGoals] = useState<DailyGoals>({
    maxTrades: 0,
    profitTarget: 0
  });
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const fullTranscriptRef = useRef("");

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
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const transcriptPart = result[0].transcript;

        if (result.isFinal) {
          finalTranscript += transcriptPart;
        } else {
          interimTranscript += transcriptPart;
        }
      }

      if (finalTranscript) {
        fullTranscriptRef.current += finalTranscript;
        setTranscript(fullTranscriptRef.current + interimTranscript);
      } else {
        setTranscript(fullTranscriptRef.current + interimTranscript);
      }
    };

    recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
      setStatus("error");
      if (event.error === "not-allowed") {
        setError("Microphone permission denied. Please allow access and reload.");
      } else {
        setError(`Recording error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      if (status === "recording") {
        // Auto-restart if still recording
        setTimeout(() => {
          if (recognitionRef.current && status === "recording") {
            recognitionRef.current.start();
          }
        }, 100);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [SpeechRecognitionConstructor, status]);

  const startRecording = () => {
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
  };

  const stopRecording = async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setStatus("processing");

    try {
      const result = await processSessionTranscript(fullTranscriptRef.current);
      setSessionResult(result);
      setStatus("completed");

      // Save session data to the database
      try {
        await fetch('/api/sessions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: 'user_123', // In a real app, get from auth
            transcript: result.transcript,
            extractedData: result.extractedData,
            summary: result.summary,
            conclusions: result.conclusions,
            dailyGoals: dailyGoals // Include daily goals
          }),
        });
      } catch (error) {
        console.error('Failed to save session:', error);
      }

      // Save AI insights to the database
      if (result.conclusions.length > 0) {
        try {
          await fetch('/api/insights', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: 'user_123', // In a real app, get from auth
              conclusions: result.conclusions,
              sessionId: `session_${Date.now()}`
            }),
          });
        } catch (error) {
          console.error('Failed to save insights:', error);
        }
      }
    } catch (err) {
      setError("Failed to process session transcript.");
      setStatus("error");
    }
  };

  const downloadPDF = () => {
    if (sessionResult) {
      generateSessionReportPDF({
        ...sessionResult,
        dailyGoals
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Daily Goals Section */}
      <DailyGoalsSection
        goals={dailyGoals}
        onGoalsChange={setDailyGoals}
        disabled={status === "recording" || status === "processing"}
      />

      {/* Recording Controls */}
      <div className="flex flex-col items-center space-y-4">
        <button
          onClick={status === "recording" ? stopRecording : startRecording}
          disabled={status === "processing"}
          className={`flex h-24 w-24 items-center justify-center rounded-full text-white transition-all ${
            status === "recording"
              ? "bg-red-500 hover:bg-red-600 animate-pulse"
              : "bg-blue-500 hover:bg-blue-600"
          } ${status === "processing" ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {status === "recording" ? (
            <Square className="h-8 w-8" />
          ) : (
            <Mic className="h-8 w-8" />
          )}
        </button>

        <div className="text-center">
          <p className="text-lg font-medium">
            {status === "idle" && "Tap to start recording"}
            {status === "recording" && "Recording... Tap to stop"}
            {status === "processing" && "Processing your session..."}
            {status === "completed" && "Session processed!"}
            {status === "error" && "Error occurred"}
          </p>
          {status === "recording" && (
            <p className="text-sm text-muted mt-1">
              Speak naturally about your trades, thoughts, and emotions
            </p>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Transcript Display */}
      {(transcript || status === "recording") && (
        <div className="rounded-lg border bg-white p-4">
          <h3 className="font-semibold mb-2">Live Transcript</h3>
          <div className="min-h-32 max-h-64 overflow-y-auto">
            <p className="text-sm whitespace-pre-wrap">
              {transcript || "Start speaking to see your transcript..."}
            </p>
          </div>
        </div>
      )}

      {/* Session Results */}
      {sessionResult && (
        <div className="space-y-4">
          <div className="rounded-lg border bg-white p-4">
            <h3 className="font-semibold mb-2">Extracted Data</h3>
            <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
              {JSON.stringify(sessionResult.extractedData, null, 2)}
            </pre>
          </div>

          <div className="rounded-lg border bg-white p-4">
            <h3 className="font-semibold mb-2">Session Summary</h3>
            <p className="text-sm whitespace-pre-wrap">{sessionResult.summary}</p>
          </div>

          {/* Goals vs Actual */}
          <GoalsVsActual goals={dailyGoals} sessionResults={sessionResult} />

          <div className="rounded-lg border bg-white p-4">
            <h3 className="font-semibold mb-2">Actionable Conclusions</h3>
            <ul className="text-sm space-y-1">
              {sessionResult.conclusions.map((conclusion, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  {conclusion}
                </li>
              ))}
            </ul>
          </div>

          {/* Download Button */}
          <div className="flex justify-center">
            <button
              onClick={downloadPDF}
              className="flex items-center gap-2 rounded-lg bg-green-500 px-4 py-2 text-white hover:bg-green-600 transition-colors"
            >
              <Download className="h-4 w-4" />
              Download Session Report (PDF)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}