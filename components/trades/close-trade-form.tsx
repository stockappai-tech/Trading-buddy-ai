"use client";

import { useState } from "react";

import { FormField } from "@/components/forms/form-field";
import { FormInput } from "@/components/forms/form-input";

type CloseTradeFormProps = {
  onSubmit?: (payload: {
    averageExitPrice?: number;
    exitReason?: string;
  }) => void | Promise<void>;
};

export function CloseTradeForm({ onSubmit }: CloseTradeFormProps) {
  const [averageExitPrice, setAverageExitPrice] = useState("");
  const [exitReason, setExitReason] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit?.({
      averageExitPrice: averageExitPrice.trim() ? Number(averageExitPrice) : undefined,
      exitReason: exitReason.trim() || undefined
    });
  }

  return (
    <form className="rounded-3xl border border-border bg-panelElevated p-4" onSubmit={handleSubmit}>
      <h3 className="text-sm font-semibold text-foreground">Close trade</h3>
      <div className="mt-4 space-y-3">
        <FormField label="Average exit price" htmlFor="close-trade-price">
          <FormInput
            id="close-trade-price"
            type="number"
            step="0.01"
            value={averageExitPrice}
            onChange={(event) => setAverageExitPrice(event.target.value)}
            placeholder="488.10"
          />
        </FormField>

        <FormField label="Exit reason" htmlFor="close-trade-reason" hint="Optional">
          <FormInput
            id="close-trade-reason"
            value={exitReason}
            onChange={(event) => setExitReason(event.target.value)}
            placeholder="Target hit into resistance."
          />
        </FormField>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          className="rounded-2xl bg-chartNegative px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Close trade
        </button>
      </div>
    </form>
  );
}
