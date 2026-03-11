"use client";

import { useState } from "react";

import { FormField } from "@/components/forms/form-field";
import { FormInput } from "@/components/forms/form-input";
import type { ActiveTrade } from "@/types/trade";

type UpdateTradeFormProps = {
  trade: ActiveTrade;
  onSubmit?: (payload: {
    stopLoss?: number;
    takeProfit?: number;
    actualEntry?: number;
    sharesFilled?: number;
    marketCondition?: string;
  }) => void | Promise<void>;
};

function toOptionalNumber(value: string) {
  if (value.trim() === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function UpdateTradeForm({ trade, onSubmit }: UpdateTradeFormProps) {
  const [stopLoss, setStopLoss] = useState(trade.stopLoss?.toString() ?? "");
  const [takeProfit, setTakeProfit] = useState(trade.takeProfit?.toString() ?? "");
  const [actualEntry, setActualEntry] = useState(trade.actualEntry?.toString() ?? "");
  const [sharesFilled, setSharesFilled] = useState(trade.sharesFilled?.toString() ?? "");
  const [marketCondition, setMarketCondition] = useState(trade.marketCondition ?? "");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit?.({
      stopLoss: toOptionalNumber(stopLoss),
      takeProfit: toOptionalNumber(takeProfit),
      actualEntry: toOptionalNumber(actualEntry),
      sharesFilled: toOptionalNumber(sharesFilled),
      marketCondition: marketCondition.trim() || undefined
    });
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
      <FormField label="Stop loss" htmlFor={`stop-loss-${trade.id}`}>
        <FormInput
          id={`stop-loss-${trade.id}`}
          type="number"
          step="0.01"
          value={stopLoss}
          onChange={(event) => setStopLoss(event.target.value)}
          placeholder="Stop loss"
        />
      </FormField>

      <FormField label="Take profit" htmlFor={`take-profit-${trade.id}`}>
        <FormInput
          id={`take-profit-${trade.id}`}
          type="number"
          step="0.01"
          value={takeProfit}
          onChange={(event) => setTakeProfit(event.target.value)}
          placeholder="Take profit"
        />
      </FormField>

      <FormField label="Actual entry" htmlFor={`actual-entry-${trade.id}`}>
        <FormInput
          id={`actual-entry-${trade.id}`}
          type="number"
          step="0.01"
          value={actualEntry}
          onChange={(event) => setActualEntry(event.target.value)}
          placeholder="Actual entry"
        />
      </FormField>

      <FormField label="Shares filled" htmlFor={`shares-filled-${trade.id}`}>
        <FormInput
          id={`shares-filled-${trade.id}`}
          type="number"
          step="1"
          value={sharesFilled}
          onChange={(event) => setSharesFilled(event.target.value)}
          placeholder="Shares"
        />
      </FormField>

      <div className="md:col-span-2">
        <FormField label="Market condition" htmlFor={`market-condition-${trade.id}`}>
          <FormInput
            id={`market-condition-${trade.id}`}
            value={marketCondition}
            onChange={(event) => setMarketCondition(event.target.value)}
            placeholder="Heavy tape, strong trend, chop..."
          />
        </FormField>
      </div>

      <div className="md:col-span-2 flex justify-end">
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 px-4 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-accentForeground"
        >
          Update trade
        </button>
      </div>
    </form>
  );
}
