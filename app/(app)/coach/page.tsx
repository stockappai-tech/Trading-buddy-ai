"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/layout/header";
import { CoachChat } from "@/components/coach/coach-chat";
import { PersonaSelector } from "@/components/coach/persona-selector";
import { Settings, X } from "lucide-react";
import { useSubscription } from "@/lib/hooks/useSubscription";
import { UpgradePrompt, UpgradeModal } from "@/components/ui/upgrade-modal";

export type CoachPersona = "tough-sergeant" | "supportive-friend" | "expert-companion";

type FeedbackItem = { advice: string; rating: "up" | "down" };
type ToneInstructions = {
  phrasesToUse?: string[];
  phrasesToAvoid?: string[];
  customTone?: string;
};

export default function CoachPage() {
  const [selectedPersona, setSelectedPersona] = useState<CoachPersona>("expert-companion");
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [toneInstructions, setToneInstructions] = useState<ToneInstructions>({});
  const [showToneModal, setShowToneModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const { features } = useSubscription();

  // Local form state for tone modal
  const [toneUse, setToneUse] = useState("");
  const [toneAvoid, setToneAvoid] = useState("");
  const [toneFreeform, setToneFreeform] = useState("");

  const handleFeedback = useCallback((advice: string, rating: "up" | "down") => {
    setFeedback((prev) => {
      const existing = prev.findIndex((f) => f.advice === advice);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { advice, rating };
        return updated;
      }
      return [...prev.slice(-19), { advice, rating }]; // keep last 20
    });
  }, []);

  const saveTone = () => {
    setToneInstructions({
      phrasesToUse: toneUse
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      phrasesToAvoid: toneAvoid
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      customTone: toneFreeform.trim() || undefined,
    });
    setShowToneModal(false);
  };

  const openToneModal = () => {
    setToneUse(toneInstructions.phrasesToUse?.join(", ") || "");
    setToneAvoid(toneInstructions.phrasesToAvoid?.join(", ") || "");
    setToneFreeform(toneInstructions.customTone || "");
    setShowToneModal(true);
  };

  return (
    <div className="space-y-6">
      {!features.coachAccess ? (
        <>
          <Header
            eyebrow="Pro Feature"
            title="AI Coach"
            description="Get personalized trading advice from your AI coach. Choose your preferred coaching style and get context-aware guidance."
          />
          <UpgradePrompt
            feature="AI Trading Coach"
            requiredTier="pro"
            onUpgrade={() => setShowUpgradeModal(true)}
          />
          <UpgradeModal
            open={showUpgradeModal}
            onClose={() => setShowUpgradeModal(false)}
            highlightTier="pro"
            featureMessage="Unlock the AI Coach to get personalized trading advice with 3 coaching personas."
          />
        </>
      ) : (
      <>
      <div className="flex items-start justify-between gap-4">
        <Header
          eyebrow="Premium Feature"
          title="AI Coach"
          description="Get personalized trading advice from your AI coach. Choose your preferred coaching style and get context-aware guidance."
        />
        <button
          onClick={openToneModal}
          className="button-secondary mt-1 flex items-center gap-2 px-3 py-2 text-sm"
          title="Customize coach tone"
        >
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Tone</span>
        </button>
      </div>

      <div className="space-y-6">
        <PersonaSelector
          selectedPersona={selectedPersona}
          onPersonaChange={setSelectedPersona}
        />

        <CoachChat
          persona={selectedPersona}
          feedback={feedback}
          onFeedback={handleFeedback}
          toneInstructions={toneInstructions}
        />
      </div>

      {/* Tone Customization Modal */}
      {showToneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-panel border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <h2 className="text-lg font-bold text-foreground">Coach Tone Settings</h2>
              <button
                onClick={() => setShowToneModal(false)}
                className="rounded-lg p-2 text-muted hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Phrases to use
                </label>
                <input
                  type="text"
                  value={toneUse}
                  onChange={(e) => setToneUse(e.target.value)}
                  placeholder="e.g. let's go champ, stay sharp"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none"
                />
                <p className="mt-1 text-xs text-muted">Comma-separated phrases</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Phrases to avoid
                </label>
                <input
                  type="text"
                  value={toneAvoid}
                  onChange={(e) => setToneAvoid(e.target.value)}
                  placeholder="e.g. don't worry, just relax"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none"
                />
                <p className="mt-1 text-xs text-muted">Comma-separated phrases</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Custom tone description
                </label>
                <textarea
                  value={toneFreeform}
                  onChange={(e) => setToneFreeform(e.target.value)}
                  placeholder="e.g. Talk to me like a Navy SEAL instructor. Be direct and never sugarcoat."
                  rows={3}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 p-6">
              <button
                onClick={() => setShowToneModal(false)}
                className="button-secondary rounded-lg px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={saveTone}
                className="button-primary rounded-lg px-4 py-2 text-sm"
              >
                Save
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