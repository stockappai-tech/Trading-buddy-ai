"use client";

import { useState } from "react";
import { Mic, Square, Download, Plus } from "lucide-react";

import { generateSessionReportPDF } from "@/lib/pdf/sessionReport";
import { DailyGoalsSection } from "@/components/live-session/DailyGoalsSection";
import { GoalsVsActual } from "@/components/live-session/GoalsVsActual";
import { ManualTradeLogModal, type ManualTradeEntry } from "@/components/live-session/ManualTradeLogModal";
import { GoalAlerts } from "@/components/live-session/GoalAlerts";
import { VoiceConversation } from "@/components/live-session/VoiceConversation";
import { useAuth, useTradingData, useSessionRecording, useGoalAlerts } from "@/lib/hooks";
import ReactMarkdown from "react-markdown";

interface DailyGoals {
  maxTrades: number;
  profitTarget: number;
  maxLoss: number;
}

export function LiveSessionRecorder() {
  const { profile } = useAuth();
  const { sessions } = useTradingData();

  const [dailyGoals, setDailyGoals] = useState<DailyGoals>({
    maxTrades: 0,
    profitTarget: 0,
    maxLoss: 0,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [manualTrades, setManualTrades] = useState<ManualTradeEntry[]>([]);

  const {
    transcript,
    status,
    sessionResult,
    setSessionResult,
    error,
    startRecording,
    stopRecording,
  } = useSessionRecording({
    userId: profile.id,
    coachPersona: profile.coachPersona,
    sessionsCount: sessions.length,
    dailyGoals,
  });

  const {
    alerts,
    calculateSessionPnL,
    handleDismissAlert,
    handleClearAllAlerts,
  } = useGoalAlerts(sessionResult, dailyGoals);

  const downloadPDF = () => {
    if (sessionResult) {
      generateSessionReportPDF({ ...sessionResult, dailyGoals });
    }
  };

  const handleManualTradeSubmit = (trade: ManualTradeEntry) => {
    setManualTrades((prev) => [...prev, trade]);

    if (sessionResult) {
      setSessionResult((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          extractedData: {
            ...prev.extractedData,
            trades: [
              ...(prev.extractedData.trades || []),
              {
                ticker: trade.ticker,
                action: trade.side,
                price: trade.buyPrice ?? undefined,
                buyPrice: trade.buyPrice ?? undefined,
                sellPrice: trade.sellPrice ?? undefined,
                stopLoss: trade.stopLoss ?? undefined,
                takeProfit: trade.takeProfit ?? undefined,
                confidence: 1.0,
              },
            ],
            emotions: trade.emotion
              ? [...(prev.extractedData.emotions || []), trade.emotion]
              : prev.extractedData.emotions,
            notes: trade.notes
              ? [...(prev.extractedData.notes || []), `[${trade.ticker}] ${trade.notes}`]
              : prev.extractedData.notes,
          },
        };
      });
    }
  };

  const sessionPnL = calculateSessionPnL();

  return (
    <div className="space-y-6">
      {/* Goal Alerts */}
      <GoalAlerts alerts={alerts} onDismiss={handleDismissAlert} onClearAll={handleClearAllAlerts} />

      {/* Daily Goals */}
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
              : "bg-accent hover:opacity-90"
          } ${status === "processing" ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {status === "recording" ? <Square className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
        </button>

        <div className="text-center">
          <p className="text-lg font-medium text-foreground">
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

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <p className="text-red-300">{error}</p>
        </div>
      )}

      {/* Transcript */}
      {(transcript || status === "recording") && (
        <div className="rounded-xl border border-border bg-panelElevated p-4">
          <h3 className="font-semibold text-foreground mb-2">Live Transcript</h3>
          <div className="min-h-32 max-h-64 overflow-y-auto">
            <p className="text-sm text-muted whitespace-pre-wrap">
              {transcript || "Start speaking to see your transcript..."}
            </p>
          </div>
        </div>
      )}

      {/* Manual Trade Button */}
      {(status === "recording" || status === "completed") && (
        <div className="flex justify-center">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-white hover:bg-purple-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Log Trade Manually
          </button>
        </div>
      )}

      {/* Manual Trades */}
      {manualTrades.length > 0 && (
        <div className="rounded-xl border border-border bg-panelElevated p-4">
          <h3 className="font-semibold text-foreground mb-4">Manually Logged Trades</h3>
          <div className="space-y-3">
            {manualTrades.map((trade, index) => (
              <div key={index} className="rounded-xl border border-accent/20 bg-accent/5 p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-foreground">
                    {trade.ticker}{" "}
                    <span className="text-sm uppercase text-accent">{trade.side}</span>
                  </div>
                  <span className="text-xs text-muted">Manual Entry</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm text-muted">
                  {trade.buyPrice && <div>Buy: ${trade.buyPrice.toFixed(2)}</div>}
                  {trade.sellPrice && <div>Sell: ${trade.sellPrice.toFixed(2)}</div>}
                  {trade.stopLoss && <div>Stop: ${trade.stopLoss.toFixed(2)}</div>}
                  {trade.takeProfit && <div>Target: ${trade.takeProfit.toFixed(2)}</div>}
                </div>
                {trade.emotion && (
                  <div className="mt-2 text-xs text-muted">
                    <strong className="text-foreground">Emotion:</strong> {trade.emotion}
                  </div>
                )}
                {trade.notes && (
                  <div className="mt-2 text-xs text-muted">
                    <strong className="text-foreground">Notes:</strong> {trade.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Session Results */}
      {sessionResult && (
        <div className="space-y-4">
          {/* Extracted Trades (formatted) */}
          {sessionResult.extractedData.trades && sessionResult.extractedData.trades.length > 0 && (
            <div className="rounded-xl border border-border bg-panelElevated p-4">
              <h3 className="font-semibold text-foreground mb-3">Extracted Trades</h3>
              <div className="space-y-3">
                {sessionResult.extractedData.trades.map((trade: { ticker?: string; action?: string; price?: number; stopLoss?: number; takeProfit?: number; confidence?: number }, idx: number) => (
                  <div key={idx} className="rounded-lg border border-border bg-background/50 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-foreground">{trade.ticker || "Unknown"}</span>
                      <span className="rounded-md bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent uppercase">
                        {trade.action || "—"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted">
                      {trade.price != null && <div>Price: ${trade.price}</div>}
                      {trade.stopLoss != null && <div>Stop: ${trade.stopLoss}</div>}
                      {trade.takeProfit != null && <div>Target: ${trade.takeProfit}</div>}
                    </div>
                    {trade.confidence != null && (
                      <div className="mt-1 text-xs text-muted">
                        Confidence: {(trade.confidence * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Session Summary / AI Debrief */}
          <div className="rounded-xl border border-border bg-panelElevated p-4">
            <h3 className="font-semibold text-foreground mb-2">Session Summary</h3>
            {sessionResult.markdownDebrief ? (
              <div className="prose prose-invert prose-sm max-w-none prose-headings:text-foreground prose-p:text-muted prose-strong:text-foreground prose-li:text-muted prose-code:text-accent">
                <ReactMarkdown>{sessionResult.markdownDebrief}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-muted whitespace-pre-wrap">{sessionResult.summary}</p>
            )}
          </div>

          <GoalsVsActual goals={dailyGoals} sessionResults={sessionResult} />

          {/* P&L Summary */}
          {sessionResult.extractedData.trades && sessionResult.extractedData.trades.length > 0 && (
            <div
              className={`rounded-xl border p-4 ${
                sessionPnL >= 0
                  ? "bg-green-500/10 border-green-500/20"
                  : "bg-red-500/10 border-red-500/20"
              }`}
            >
              <h3 className={`font-semibold mb-3 ${sessionPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                Session P&L
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className={`text-xs ${sessionPnL >= 0 ? "text-green-500/70" : "text-red-500/70"}`}>Total P&L</p>
                  <p className={`text-2xl font-bold truncate ${sessionPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                    ${sessionPnL.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className={`text-xs ${sessionPnL >= 0 ? "text-green-500/70" : "text-red-500/70"}`}>Trades</p>
                  <p className={`text-2xl font-bold ${sessionPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {sessionResult.extractedData.trades.length}
                  </p>
                </div>
                <div>
                  <p className={`text-xs ${sessionPnL >= 0 ? "text-green-500/70" : "text-red-500/70"}`}>Avg P&L</p>
                  <p className={`text-2xl font-bold truncate ${sessionPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                    ${(sessionPnL / sessionResult.extractedData.trades.length).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-border bg-panelElevated p-4">
            <h3 className="font-semibold text-foreground mb-2">Actionable Conclusions</h3>
            <ul className="text-sm text-muted space-y-1">
              {sessionResult.conclusions.map((conclusion, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-accent mr-2">•</span>
                  {conclusion}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center">
            <button
              onClick={downloadPDF}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-white hover:bg-green-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              Download Session Report (PDF)
            </button>
          </div>

          <div className="mt-6 border-t border-border pt-6">
            <VoiceConversation sessionData={sessionResult} coachPersona={profile.coachPersona} />
          </div>
        </div>
      )}

      <ManualTradeLogModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleManualTradeSubmit}
      />
    </div>
  );
}