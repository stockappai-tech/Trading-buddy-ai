"use client";

import { useState } from "react";

import { FormTextarea } from "@/components/forms/form-textarea";

type AddNoteBoxProps = {
  onSubmit?: (payload: { noteType: "during_trade_note"; content: string }) => void | Promise<void>;
};

export function AddNoteBox({ onSubmit }: AddNoteBoxProps) {
  const [content, setContent] = useState("");

  async function handleSave() {
    if (!content.trim()) return;
    await onSubmit?.({
      noteType: "during_trade_note",
      content: content.trim()
    });
    setContent("");
  }

  return (
    <section className="rounded-3xl border border-border bg-panelElevated p-4">
      <h3 className="text-sm font-semibold text-foreground">Add note</h3>
      <p className="mt-1 text-xs text-muted">
        Capture what changed before it gets lost.
      </p>

      <div className="mt-4 space-y-3">
        <FormTextarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Momentum looks weak into resistance..."
          className="min-h-24 bg-background/20"
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-2xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/30 hover:bg-accent/10 hover:text-accent"
          >
            Save note
          </button>
        </div>
      </div>
    </section>
  );
}
