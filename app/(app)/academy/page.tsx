"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { academyStrategies, type AcademyStrategy } from "@/lib/data/academy-strategies";
import { BookOpen, TrendingUp, ShieldAlert, Target, Sparkles, Brain, X, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useSubscription } from "@/lib/hooks/useSubscription";
import { UpgradePrompt, UpgradeModal } from "@/components/ui/upgrade-modal";

const iconMap: Record<string, React.ElementType> = {
  TrendingUp,
  ShieldAlert,
  Target,
  BrainCircuit: Brain,
  Sparkles,
};

export default function AcademyPage() {
  const [selectedStrategy, setSelectedStrategy] = useState<AcademyStrategy | null>(null);
  const [dailyTip, setDailyTip] = useState<string | null>(null);
  const [isGeneratingTip, setIsGeneratingTip] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const { features } = useSubscription();

  useEffect(() => {
    if (dailyTip !== null || isGeneratingTip) return;

    const generateTip = async () => {
      setIsGeneratingTip(true);
      try {
        const res = await fetch("/api/coach/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: "Give me a short, actionable trading psychology tip (max 2 sentences).",
            persona: "expert-companion",
            conversationHistory: [],
          }),
        });
        const data = await res.json();
        setDailyTip(data.response || "Stay disciplined and stick to your trading plan.");
      } catch {
        setDailyTip("Always manage your risk. Never risk more than 1-2% of your account on a single trade.");
      } finally {
        setIsGeneratingTip(false);
      }
    };

    generateTip();
  }, [dailyTip, isGeneratingTip]);

  return (
    <div className="space-y-6">
      <Header
        eyebrow="Education"
        title="Trading Academy"
        description="Master institutional trading strategies with in-depth lessons, mathematical formulas, and interactive case studies."
      />

      {!features.academyAccess ? (
        <>
          <UpgradePrompt
            feature="Trading Academy"
            requiredTier="pro"
            onUpgrade={() => setShowUpgradeModal(true)}
          />
          <UpgradeModal
            open={showUpgradeModal}
            onClose={() => setShowUpgradeModal(false)}
            highlightTier="pro"
            featureMessage="Unlock the Trading Academy to access all lessons, strategies, and AI-powered daily tips."
          />
        </>
      ) : (
      <>
      {/* AI Personalized Tip */}
      <div className="surface-card glass-highlight relative overflow-hidden p-5">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-accent/10 blur-2xl" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="shrink-0 rounded-xl bg-accent/10 p-3 text-accent">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h3 className="mb-2 text-lg font-bold text-foreground">Personalized AI Tip</h3>
            {isGeneratingTip ? (
              <div className="flex items-center gap-2 text-sm text-muted">
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing your trading history…
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-muted">{dailyTip}</p>
            )}
          </div>
        </div>
      </div>

      {/* Strategies Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {academyStrategies.map((strategy) => {
          const Icon = iconMap[strategy.icon] || BookOpen;
          return (
            <button
              key={strategy.id}
              onClick={() => setSelectedStrategy(strategy)}
              className="surface-card glass-highlight group cursor-pointer p-5 text-left transition-colors hover:bg-white/10"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 rounded-xl bg-accent/10 p-3 text-accent transition-colors group-hover:bg-accent group-hover:text-accentForeground">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="mb-2 text-lg font-bold text-foreground">{strategy.title}</h3>
                  <p className="mb-4 text-sm leading-relaxed text-muted">{strategy.description}</p>
                  <div className="flex items-center gap-4 text-xs font-medium">
                    <span className="rounded-md bg-white/5 px-2 py-1 text-muted">{strategy.difficulty}</span>
                    <span className="flex items-center gap-1 text-muted">
                      <BookOpen className="h-3 w-3" />
                      {strategy.time}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Coming Soon */}
      <div className="surface-card glass-highlight p-8 text-center">
        <h2 className="mb-4 text-2xl font-bold text-foreground">More content coming soon!</h2>
        <p className="mx-auto max-w-xl text-muted">
          We are constantly updating the Academy with new strategies, market breakdowns, and psychological exercises.
        </p>
      </div>

      {/* Strategy Detail Modal */}
      {selectedStrategy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="surface-floating flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-accent/10 p-2 text-accent">
                  {(() => {
                    const Icon = iconMap[selectedStrategy.icon] || BookOpen;
                    return <Icon className="h-5 w-5" />;
                  })()}
                </div>
                <h2 className="text-xl font-bold text-foreground">{selectedStrategy.title}</h2>
              </div>
              <button
                onClick={() => setSelectedStrategy(null)}
                className="rounded-lg p-2 text-muted transition-colors hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              <div className="mb-6 flex items-center gap-4 text-xs font-medium">
                <span className="rounded-md bg-white/5 px-2 py-1 text-muted">{selectedStrategy.difficulty}</span>
                <span className="flex items-center gap-1 text-muted">
                  <BookOpen className="h-3 w-3" />
                  {selectedStrategy.time}
                </span>
              </div>

              <div className="prose prose-invert max-w-none prose-headings:text-foreground prose-p:text-muted prose-strong:text-foreground prose-li:text-muted prose-code:text-accent">
                <ReactMarkdown>{selectedStrategy.content}</ReactMarkdown>
              </div>
            </div>

            <div className="flex justify-end border-t border-white/10 bg-white/5 p-6">
              <button
                onClick={() => setSelectedStrategy(null)}
                className="button-secondary rounded-lg px-4 py-2 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}