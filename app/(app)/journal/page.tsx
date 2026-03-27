import { JournalComposer } from "@/components/journal/journal-composer";
import { OpenTradesContext } from "@/components/journal/open-trades-context";
import { Header } from "@/components/layout/header";

export default function JournalPage() {
  return (
    <div className="space-y-8">
      <Header
        eyebrow="Journal"
        title="Capture the trade while it is still honest"
        description="Use voice or manual entry to log the setup, execution, and emotion before hindsight rewrites the trade."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-3xl border border-border bg-panel p-5 shadow-panel md:col-span-2">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Journal flow</p>
          <h2 className="mt-3 text-xl font-semibold text-foreground">Voice first, form second, review immediately</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Speak the trade in plain language, let the parser structure it, then tighten anything missing in the entry form.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-panelElevated p-5 shadow-panel">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">What to log</p>
          <div className="mt-3 space-y-2 text-sm text-muted">
            <p>Setup and thesis</p>
            <p>Entry, stop, target, size</p>
            <p>Emotion before and during execution</p>
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <JournalComposer />

        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Journaling standard</p>
            <div className="mt-4 space-y-3 text-sm leading-6 text-muted">
              <p>Log the reason for the trade before you judge the result.</p>
              <p>Keep notes specific enough that you can verify them later.</p>
              <p>Name the emotion directly instead of softening it.</p>
            </div>
          </section>

          <OpenTradesContext />
        </div>
      </div>
    </div>
  );
}
