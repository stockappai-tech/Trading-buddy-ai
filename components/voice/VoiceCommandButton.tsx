"use client";

import { Mic, Square } from "lucide-react";

import { cn } from "@/lib/utils";
import type { VoiceCommandStatus } from "@/lib/voice/types";

type VoiceCommandButtonProps = {
  status?: VoiceCommandStatus;
  disabled?: boolean;
  onClick?: () => void;
};

const statusLabel: Record<VoiceCommandStatus, string> = {
  idle: "Voice command",
  listening: "Listening...",
  processing: "Processing...",
  error: "Retry voice"
};

export function VoiceCommandButton({
  status = "idle",
  disabled = false,
  onClick
}: VoiceCommandButtonProps) {
  const isListening = status === "listening";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-2xl border px-4 text-sm font-medium transition-colors",
        isListening
          ? "border-accent/40 bg-accent text-accentForeground"
          : "border-border bg-panelElevated text-foreground hover:border-accent/30 hover:bg-accent/10 hover:text-accent",
        disabled && "cursor-not-allowed opacity-60"
      )}
    >
      {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      <span>{statusLabel[status]}</span>
    </button>
  );
}
