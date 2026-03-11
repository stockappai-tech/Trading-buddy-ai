import { TradeForm } from "@/components/journal/trade-form";
import { VoiceTranscriptInput } from "@/components/voice/VoiceTranscriptInput";

export function JournalComposer() {
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-border bg-panelElevated p-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Example prompt</p>
        <p className="mt-3 text-sm leading-6 text-foreground">
          Long NVDA 200 shares at 482.50, stop 479, target 488. Breakout setup. Feeling calm.
        </p>
      </div>
      <VoiceTranscriptInput />
      <TradeForm />
    </div>
  );
}
