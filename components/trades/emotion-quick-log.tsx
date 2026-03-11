"use client";

import { useState } from "react";

type EmotionQuickLogProps = {
  tradeId: string;
  currentEmotion?: string | null;
  onLog?: (payload: { stage: "during"; emotionLabel: string }) => void | Promise<void>;
};

const quickEmotions = ["calm", "focused", "nervous", "hesitant", "confident", "frustrated"];

export function EmotionQuickLog({
  tradeId,
  currentEmotion,
  onLog
}: EmotionQuickLogProps) {
  const [customEmotion, setCustomEmotion] = useState("");

  return (
    <section className="rounded-3xl border border-border bg-panelElevated p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Emotion quick log</h3>
          <p className="mt-1 text-xs text-muted">
            Current: {currentEmotion ?? "not logged"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {quickEmotions.map((emotion) => (
          <button
            key={`${tradeId}-${emotion}`}
            type="button"
            onClick={() => onLog?.({ stage: "during", emotionLabel: emotion })}
            className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent/30 hover:bg-accent/10 hover:text-accent"
          >
            {emotion}
          </button>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={customEmotion}
          onChange={(event) => setCustomEmotion(event.target.value)}
          placeholder="Custom emotion"
          className="h-10 flex-1 rounded-2xl border border-border bg-background/20 px-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
        />
        <button
          type="button"
          onClick={() => {
            if (!customEmotion.trim()) return;
            onLog?.({ stage: "during", emotionLabel: customEmotion.trim() });
            setCustomEmotion("");
          }}
          className="rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-accent/30 hover:bg-accent/10 hover:text-accent"
        >
          Log
        </button>
      </div>
    </section>
  );
}
