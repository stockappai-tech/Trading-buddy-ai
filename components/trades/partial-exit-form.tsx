"use client";

import { useState } from "react";

import { FormField } from "@/components/forms/form-field";
import { FormInput } from "@/components/forms/form-input";

type PartialExitFormProps = {
  onSubmit?: (payload: { price: number; shares: number; note?: string }) => void | Promise<void>;
};

export function PartialExitForm({ onSubmit }: PartialExitFormProps) {
  const [price, setPrice] = useState("");
  const [shares, setShares] = useState("");
  const [note, setNote] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedPrice = Number(price);
    const parsedShares = Number(shares);

    if (Number.isNaN(parsedPrice) || Number.isNaN(parsedShares)) {
      return;
    }

    await onSubmit?.({
      price: parsedPrice,
      shares: parsedShares,
      note: note.trim() || undefined
    });

    setNote("");
  }

  return (
    <form className="rounded-3xl border border-border bg-panelElevated p-4" onSubmit={handleSubmit}>
      <h3 className="text-sm font-semibold text-foreground">Partial exit</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <FormField label="Exit price" htmlFor="partial-exit-price">
          <FormInput
            id="partial-exit-price"
            type="number"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="487.25"
          />
        </FormField>
        <FormField label="Shares" htmlFor="partial-exit-shares">
          <FormInput
            id="partial-exit-shares"
            type="number"
            step="1"
            value={shares}
            onChange={(event) => setShares(event.target.value)}
            placeholder="100"
          />
        </FormField>
      </div>

      <div className="mt-3">
        <FormField label="Note" htmlFor="partial-exit-note" hint="Optional">
          <FormInput
            id="partial-exit-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Scaled into first push."
          />
        </FormField>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-2xl border border-warning/30 bg-warning/10 px-4 py-2 text-sm font-medium text-warning transition-colors hover:bg-warning hover:text-background"
        >
          Log partial exit
        </button>
      </div>
    </form>
  );
}
