"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Clock, Mic, TrendingUp, TrendingDown, Minus, FileText, Lightbulb, Heart } from "lucide-react";
import { Header } from "@/components/layout/header";
import { GoalsVsActual } from "@/components/live-session/GoalsVsActual";
import ReactMarkdown from "react-markdown";

interface Session {
  id: string;
  userId: string;
  date: string;
  transcript: string;
  markdownDebrief?: string;
  overallEmotion?: string;
  totalPnl?: number;
  extractedData: {
    trades?: Array<{
      ticker?: string;
      action?: string;
      price?: number;
      stopLoss?: number;
      takeProfit?: number;
    }>;
    emotions?: string[];
    notes?: string[];
  };
  summary: string;
  conclusions: string[];
  dailyGoals?: {
    maxTrades: number;
    profitTarget: number;
  };
  createdAt: string;
}

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'transcript' | 'trades' | 'insights'>('transcript');

  useEffect(() => {
    const fetchSession = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/sessions?userId=user_123&sessionId=${sessionId}`);
        const sessionData = await response.json();

        if (!response.ok) {
          throw new Error(sessionData?.error || 'Failed to fetch session');
        }

        setSession(sessionData);
      } catch (error) {
        console.error("Failed to fetch session:", error);
        setSession(null);
        setError(error instanceof Error ? error.message : 'Failed to fetch session');
      } finally {
        setLoading(false);
      }
    };

    if (sessionId) {
      fetchSession();
    }
  }, [sessionId]);

  const getTradeIcon = (action?: string) => {
    switch (action?.toLowerCase()) {
      case 'long':
      case 'buy':
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'short':
      case 'sell':
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      default:
        return <Minus className="h-5 w-5 text-gray-500" />;
    }
  };

  const getEmotionColor = (emotion: string) => {
    const emotionColors: Record<string, string> = {
      confident: 'bg-green-500/10 text-green-400',
      nervous: 'bg-yellow-500/10 text-yellow-400',
      excited: 'bg-blue-500/10 text-blue-400',
      frustrated: 'bg-red-500/10 text-red-400',
      calm: 'bg-purple-500/10 text-purple-400',
      focused: 'bg-indigo-500/10 text-indigo-400'
    };
    return emotionColors[emotion.toLowerCase()] || 'bg-white/5 text-muted';
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <Header
          eyebrow="Session Details"
          title="Loading session..."
          description="Fetching session data and insights."
        />
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel animate-pulse">
          <div className="h-6 bg-muted rounded mb-4"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="space-y-8">
        <Header
          eyebrow="Session Details"
          title={error ? 'Unable to load session' : 'Session not found'}
          description={error ? 'The session request failed before the page could render.' : 'The requested session could not be found.'}
        />
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel text-center">
          <p className="text-muted mb-4">{error || 'This session may have been deleted or you may not have access to it.'}</p>
          <button
            onClick={() => router.push('/history')}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-accentForeground hover:bg-accent/90 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Header
        eyebrow="Session Details"
        title={new Date(session.date).toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}
        description={`Session from ${new Date(session.createdAt).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        })}`}
      />

      {/* Navigation */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/history')}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent/10 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to History
        </button>
      </div>

      {/* Session Summary */}
      <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
        <h2 className="text-lg font-semibold text-foreground mb-3">Session Summary</h2>
        <p className="text-foreground">{session.summary}</p>
        {(session.overallEmotion || session.totalPnl !== undefined) && (
          <div className="mt-4 flex flex-wrap gap-3">
            {session.overallEmotion && (
              <span className="rounded-md bg-purple-500/10 px-2 py-1 text-xs font-medium text-purple-400">
                {session.overallEmotion}
              </span>
            )}
            {session.totalPnl !== undefined && session.totalPnl !== null && (
              <span className={`rounded-md px-2 py-1 text-xs font-medium ${session.totalPnl >= 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                P&L: ${session.totalPnl}
              </span>
            )}
          </div>
        )}
      </div>

      {/* AI Markdown Debrief */}
      {session.markdownDebrief && (
        <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-foreground mb-4">AI Session Debrief</h2>
          <div className="prose prose-invert max-w-none prose-headings:text-foreground prose-p:text-muted prose-strong:text-foreground prose-li:text-muted prose-code:text-accent">
            <ReactMarkdown>{session.markdownDebrief}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Daily Goals */}
      {session.dailyGoals && (session.dailyGoals.maxTrades > 0 || session.dailyGoals.profitTarget > 0) && (
        <div className="rounded-3xl border border-accent/20 bg-accent/5 p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            🎯 Daily Goals Set
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {session.dailyGoals.maxTrades > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                  <TrendingUp className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted">Max Trades</p>
                  <p className="font-semibold text-foreground">{session.dailyGoals.maxTrades}</p>
                </div>
              </div>
            )}
            {session.dailyGoals.profitTarget > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                  <FileText className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted">Profit Target</p>
                  <p className="font-semibold text-foreground">${session.dailyGoals.profitTarget.toFixed(2)}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Goals vs Actual */}
      {session.dailyGoals && (session.dailyGoals.maxTrades > 0 || session.dailyGoals.profitTarget > 0) && (
        <GoalsVsActual goals={session.dailyGoals} sessionResults={session} />
      )}

      {/* Tab Navigation */}
      <div className="flex gap-1 rounded-2xl border border-border bg-panelElevated p-1">
        {[
          { key: 'transcript' as const, label: 'Transcript', icon: Mic },
          { key: 'trades' as const, label: 'Trades', icon: TrendingUp },
          { key: 'insights' as const, label: 'AI Insights', icon: Lightbulb }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-accent text-accentForeground'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
        {activeTab === 'transcript' && (
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">Raw Transcript</h3>
            <div className="rounded-2xl border border-border bg-background/50 p-4">
              <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                {session.transcript}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'trades' && (
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">Extracted Trades</h3>
            {session.extractedData.trades && session.extractedData.trades.length > 0 ? (
              <div className="space-y-4">
                {session.extractedData.trades.map((trade, index) => (
                  <div key={index} className="rounded-2xl border border-border bg-background/50 p-4">
                    <div className="flex items-center gap-3 mb-3">
                      {getTradeIcon(trade.action)}
                      <div>
                        <h4 className="font-semibold text-foreground">
                          {trade.ticker || 'Unknown Ticker'}
                        </h4>
                        <p className="text-sm text-muted capitalize">
                          {trade.action || 'Unknown Action'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      {trade.price && (
                        <div>
                          <span className="text-muted">Entry Price:</span>
                          <span className="ml-2 font-medium">${trade.price}</span>
                        </div>
                      )}
                      {trade.stopLoss && (
                        <div>
                          <span className="text-muted">Stop Loss:</span>
                          <span className="ml-2 font-medium">${trade.stopLoss}</span>
                        </div>
                      )}
                      {trade.takeProfit && (
                        <div>
                          <span className="text-muted">Take Profit:</span>
                          <span className="ml-2 font-medium">${trade.takeProfit}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No trades were extracted from this session.</p>
            )}

            {/* Emotions */}
            {session.extractedData.emotions && session.extractedData.emotions.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Emotions Detected
                </h4>
                <div className="flex flex-wrap gap-2">
                  {session.extractedData.emotions.map((emotion, index) => (
                    <span
                      key={index}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getEmotionColor(emotion)}`}
                    >
                      {emotion}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {session.extractedData.notes && session.extractedData.notes.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Additional Notes
                </h4>
                <ul className="space-y-2">
                  {session.extractedData.notes.map((note, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-accent mt-1">•</span>
                      <span className="text-foreground">{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'insights' && (
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">AI-Generated Insights</h3>
            {session.conclusions && session.conclusions.length > 0 ? (
              <div className="space-y-4">
                {session.conclusions.map((conclusion, index) => (
                  <div key={index} className="rounded-2xl border border-accent/20 bg-accent/5 p-4">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                      <p className="text-foreground">{conclusion}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No AI insights were generated for this session.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}