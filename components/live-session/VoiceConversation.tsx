"use client";

/**
 * Voice Conversation Component
 * Two-way voice dialogue with AI coach
 * Features: Real-time transcription, streaming responses, TTS
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Square, AlertCircle, Volume2, VolumeX, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getTTSService } from '@/lib/voice/textToSpeech';
import type {
  BrowserSpeechRecognition,
  BrowserSpeechRecognitionEvent,
  BrowserSpeechRecognitionErrorEvent,
  SessionProcessingResult,
} from '@/lib/voice/types';

interface VoiceConversationProps {
  sessionData?: SessionProcessingResult;
  coachPersona?: string;
}

type ConversationStatus = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

interface ConversationTurn {
  speaker: 'user' | 'coach';
  text: string;
  timestamp: Date;
}

export function VoiceConversation({
  sessionData,
  coachPersona,
}: VoiceConversationProps) {
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState<ConversationStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [conversation, setConversation] = useState<ConversationTurn[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [latency, setLatency] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const ttsServiceRef = useRef(getTTSService());
  const fullTranscriptRef = useRef('');
  const conversationHistoryRef = useRef<ConversationTurn[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const SpeechRecognitionConstructor = useMemo(() => {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
  }, []);

  /**
   * Get user-friendly error message
   */
  const getErrorMessage = useCallback((errorCode: string): string => {
    const messages: Record<string, string> = {
      'not-allowed': 'Microphone permission denied. Check browser settings.',
      'network': 'Network error. Check connection.',
      'no-speech': 'No speech detected. Try again.',
      'audio-capture': 'Microphone not detected. Check hardware.',
      'service-not-allowed': 'Speech recognition not allowed.',
    };
    return messages[errorCode] || `Error: ${errorCode}`;
  }, []);

  /**
   * Process user transcript through server-side coach API
   */
  const handleProcessTranscript = useCallback(async () => {
    if (!fullTranscriptRef.current.trim()) {
      setStatus('idle');
      return;
    }

    const userText = fullTranscriptRef.current;
    setStatus('processing');

    try {
      // Add user message to conversation
      const userTurn: ConversationTurn = {
        speaker: 'user',
        text: userText,
        timestamp: new Date(),
      };
      conversationHistoryRef.current.push(userTurn);
      setConversation((prev) => [...prev, userTurn]);

      // Call coach API with streaming
      const startTime = Date.now();
      abortControllerRef.current = new AbortController();

      let coachResponse = '';

      const response = await fetch('/api/coach/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: userText,
          sessionData,
          coachPersona,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`Coach API error: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';

      // Process stream chunks
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const content = line.slice(6);
            try {
              const chunk = JSON.parse(content);

              if (chunk.type === 'response' && chunk.content) {
                coachResponse += chunk.content;
              } else if (chunk.type === 'complete') {
                // Response complete
                const latencyMs = Date.now() - startTime;
                setLatency(latencyMs);

                // Add coach message
                const coachTurn: ConversationTurn = {
                  speaker: 'coach',
                  text: coachResponse,
                  timestamp: new Date(),
                };
                conversationHistoryRef.current.push(coachTurn);
                setConversation((prev) => [...prev, coachTurn]);

                // Play response if not muted
                if (!isMuted && coachResponse.trim()) {
                  setStatus('speaking');
                  try {
                    await ttsServiceRef.current.speak(coachResponse);
                  } catch (ttsError) {
                    console.error('TTS error:', ttsError);
                  }
                }

                setStatus('idle');
                fullTranscriptRef.current = '';
                setTranscript('');
              } else if (chunk.type === 'error') {
                throw new Error(chunk.error);
              }
            } catch (parseError) {
              // Ignore parse errors
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        setStatus('idle');
      } else {
        setStatus('error');
        setError(error instanceof Error ? error.message : 'Processing failed');
      }
    }
  }, [sessionData, coachPersona, isMuted]);

  /**
   * Initialize speech recognition
   */
  useEffect(() => {
    if (!SpeechRecognitionConstructor) {
      setError('Speech recognition not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setStatus('listening');
      setError(null);
    };

    recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.results.length - 1; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        fullTranscriptRef.current += finalTranscript;
      }

      setTranscript(fullTranscriptRef.current + interimTranscript);
    };

    recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
      setStatus('error');
      const errorMessage = getErrorMessage(event.error);
      setError(errorMessage);
    };

    recognition.onend = () => {
      // Auto-process final transcript
      if (fullTranscriptRef.current.trim()) {
        handleProcessTranscript();
      } else {
        setStatus('idle');
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [SpeechRecognitionConstructor, getErrorMessage, handleProcessTranscript]);

  /**
   * Start voice recording
   */
  const startListening = () => {
    if (!recognitionRef.current) return;
    fullTranscriptRef.current = '';
    setTranscript('');
    setError(null);
    recognitionRef.current.start();
  };

  /**
   * Stop recording and process
   */
  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  /**
   * Interrupt current processing
   */
  const handleInterrupt = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    ttsServiceRef.current.stop();
    setStatus('idle');
    fullTranscriptRef.current = '';
    setTranscript('');
  };

  /**
   * Clear conversation
   */
  const handleClearConversation = () => {
    conversationHistoryRef.current = [];
    setConversation([]);
    setTranscript('');
    fullTranscriptRef.current = '';
  };

  return (
    <div className="rounded-lg border border-border bg-panel p-6 shadow-md">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Voice Coach</h2>
          <p className="text-sm text-muted">Real-time trading psychology guidance</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={cn(
              'inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors',
              isMuted
                ? 'border-red-500/30 bg-red-500/10 text-red-400'
                : 'border-border bg-panelElevated text-foreground hover:border-accent/30'
            )}
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-panelElevated transition-colors hover:border-accent/30"
            title="Settings"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Status & Latency */}
      <div className="mb-4 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <div
            className={cn('h-3 w-3 rounded-full', {
              'bg-green-500': status === 'idle',
              'bg-blue-500': status === 'listening',
              'bg-yellow-500': status === 'processing',
              'bg-purple-500': status === 'speaking',
              'bg-red-500': status === 'error',
            })}
          />
          <span className="text-muted">
            {status === 'idle' && 'Ready'}
            {status === 'listening' && 'Listening...'}
            {status === 'processing' && 'Processing...'}
            {status === 'speaking' && 'Speaking...'}
            {status === 'error' && 'Error'}
          </span>
        </div>
        {latency !== null && (
          <span className="text-muted">Latency: {latency}ms</span>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 flex gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-red-300">{error}</div>
        </div>
      )}

      {/* Conversation Display */}
      <div className="mb-6 max-h-64 overflow-y-auto rounded-lg border border-border/50 bg-panelElevated p-4 space-y-4">
        {conversation.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-center text-sm text-muted">
              {status === 'idle'
                ? 'Tap the microphone to start speaking'
                : 'Conversation will appear here...'}
            </p>
          </div>
        ) : (
          conversation.map((turn, idx) => (
            <div
              key={idx}
              className={cn('rounded-lg p-3', {
                'bg-accent/10 border border-accent/20': turn.speaker === 'user',
                'bg-panelElevated border border-border': turn.speaker === 'coach',
              })}
            >
              <div
                className={cn('text-xs font-semibold mb-1', {
                  'text-accent': turn.speaker === 'user',
                  'text-muted': turn.speaker === 'coach',
                })}
              >
                {turn.speaker === 'user' ? 'You' : 'Coach'}
              </div>
              <p className="text-sm text-foreground">{turn.text}</p>
              <div className="text-xs text-muted mt-2">
                {turn.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Current Transcript */}
      {transcript && (
        <div className="mb-6 rounded-lg border border-accent bg-accent/5 p-4">
          <p className="text-xs font-semibold text-accent mb-2">Live Transcript</p>
          <p className="text-sm text-foreground">{transcript}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3">
        {status === 'idle' ? (
          <button
            onClick={startListening}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 font-semibold text-accentForeground transition-opacity hover:opacity-90"
          >
            <Mic className="h-5 w-5" />
            Start Speaking
          </button>
        ) : status === 'listening' ? (
          <button
            onClick={stopListening}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Square className="h-5 w-5" />
            Tap to Stop
          </button>
        ) : (
          <button
            onClick={handleInterrupt}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Square className="h-5 w-5" />
            Stop & Cancel
          </button>
        )}

        {conversation.length > 0 && (
          <button
            onClick={handleClearConversation}
            disabled={status !== 'idle'}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-panelElevated px-4 py-3 text-sm font-medium transition-colors hover:border-accent/30 disabled:opacity-50"
          >
            Clear
          </button>
        )}
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="mt-6 rounded-lg border border-border bg-panelElevated p-4 space-y-3">
          <div className="text-sm font-semibold text-foreground">Voice Settings</div>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isMuted}
                onChange={(e) => setIsMuted(e.target.checked)}
                className="rounded"
              />
              <span>Mute audio responses</span>
            </label>
            <div className="text-xs text-muted mt-3">
              Cache size: {Math.round(getTTSService().getStatus().cacheSize)} responses
            </div>
            <div className="text-xs text-muted">
              Conversation: {conversation.length} turns
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
