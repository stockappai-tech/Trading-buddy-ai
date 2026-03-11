"use client";

import { useMemo, useState } from "react";
import { z } from "zod";

import { FormField } from "@/components/forms/form-field";
import { FormInput } from "@/components/forms/form-input";
import { FormSelect } from "@/components/forms/form-select";
import { FormTextarea } from "@/components/forms/form-textarea";
import { tradeSideSchema } from "@/lib/validators/trade";

const tradeFormSchema = z.object({
  ticker: z
    .string()
    .trim()
    .min(1, "Ticker is required.")
    .max(16, "Ticker must be 16 characters or fewer.")
    .regex(/^[A-Za-z.\-]+$/, "Ticker contains invalid characters.")
    .transform((value) => value.toUpperCase()),
  side: tradeSideSchema,
  strategy: z.string().trim().max(120, "Strategy must be 120 characters or fewer.").optional().or(z.literal("")),
  plannedEntry: z.number().nonnegative("Planned entry must be zero or greater.").optional(),
  actualEntry: z.number().nonnegative("Actual entry must be zero or greater.").optional(),
  stopLoss: z.number().nonnegative("Stop loss must be zero or greater.").optional(),
  takeProfit: z.number().nonnegative("Take profit must be zero or greater.").optional(),
  sharesFilled: z.number().nonnegative("Shares filled must be zero or greater.").optional(),
  entryReason: z.string().trim().max(500, "Entry reason must be 500 characters or fewer.").optional().or(z.literal("")),
  marketCondition: z.string().trim().max(250, "Market condition must be 250 characters or fewer.").optional().or(z.literal(""))
});

export type TradeFormValues = z.infer<typeof tradeFormSchema>;
type TradeFormErrors = Partial<Record<keyof TradeFormValues, string>>;

const defaultValues: TradeFormValues = {
  ticker: "",
  side: "long",
  strategy: "",
  plannedEntry: undefined,
  actualEntry: undefined,
  stopLoss: undefined,
  takeProfit: undefined,
  sharesFilled: undefined,
  entryReason: "",
  marketCondition: ""
};

function optionalNumber(value: string) {
  if (value === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function TradeForm() {
  const [values, setValues] = useState<TradeFormValues>(defaultValues);
  const [errors, setErrors] = useState<TradeFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitSuccessful, setIsSubmitSuccessful] = useState(false);

  const fields = useMemo(
    () => ({
      ticker: {
        value: values.ticker,
        onChange: (value: string) => setValues((current) => ({ ...current, ticker: value }))
      },
      side: {
        value: values.side,
        onChange: (value: TradeFormValues["side"]) =>
          setValues((current) => ({ ...current, side: value }))
      },
      strategy: {
        value: values.strategy ?? "",
        onChange: (value: string) => setValues((current) => ({ ...current, strategy: value }))
      },
      plannedEntry: {
        value: values.plannedEntry?.toString() ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, plannedEntry: optionalNumber(value) }))
      },
      actualEntry: {
        value: values.actualEntry?.toString() ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, actualEntry: optionalNumber(value) }))
      },
      stopLoss: {
        value: values.stopLoss?.toString() ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, stopLoss: optionalNumber(value) }))
      },
      takeProfit: {
        value: values.takeProfit?.toString() ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, takeProfit: optionalNumber(value) }))
      },
      sharesFilled: {
        value: values.sharesFilled?.toString() ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, sharesFilled: optionalNumber(value) }))
      },
      entryReason: {
        value: values.entryReason ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, entryReason: value }))
      },
      marketCondition: {
        value: values.marketCondition ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, marketCondition: value }))
      }
    }),
    [values]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setIsSubmitSuccessful(false);

    const result = tradeFormSchema.safeParse(values);

    if (!result.success) {
      const nextErrors: TradeFormErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof TradeFormValues | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }

      setErrors(nextErrors);
      setIsSubmitting(false);
      return;
    }

    setErrors({});
    await new Promise((resolve) => setTimeout(resolve, 300));
    console.log("Trade form payload", result.data);
    setValues(result.data);
    setIsSubmitting(false);
    setIsSubmitSuccessful(true);
  }

  return (
    <section className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">Trade entry form</h2>
        <p className="text-sm text-muted">
          Built with TypeScript and Zod validation so it can post directly to the trade API later.
        </p>
      </div>

      <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FormField label="Ticker" htmlFor="ticker" error={errors.ticker}>
            <FormInput
              id="ticker"
              placeholder="AMD"
              autoComplete="off"
              value={fields.ticker.value}
              onChange={(event) => fields.ticker.onChange(event.target.value)}
            />
          </FormField>

          <FormField label="Side" htmlFor="side" error={errors.side}>
            <FormSelect
              id="side"
              value={fields.side.value}
              onChange={(event) => fields.side.onChange(event.target.value as TradeFormValues["side"])}
            >
              <option value="long">Long</option>
              <option value="short">Short</option>
            </FormSelect>
          </FormField>

          <FormField label="Strategy" htmlFor="strategy" error={errors.strategy}>
            <FormInput
              id="strategy"
              placeholder="Breakout"
              autoComplete="off"
              value={fields.strategy.value}
              onChange={(event) => fields.strategy.onChange(event.target.value)}
            />
          </FormField>

          <FormField
            label="Planned entry"
            htmlFor="plannedEntry"
            error={errors.plannedEntry}
          >
            <FormInput
              id="plannedEntry"
              type="number"
              step="0.01"
              placeholder="176.20"
              value={fields.plannedEntry.value}
              onChange={(event) => fields.plannedEntry.onChange(event.target.value)}
            />
          </FormField>

          <FormField
            label="Actual entry"
            htmlFor="actualEntry"
            error={errors.actualEntry}
          >
            <FormInput
              id="actualEntry"
              type="number"
              step="0.01"
              placeholder="176.35"
              value={fields.actualEntry.value}
              onChange={(event) => fields.actualEntry.onChange(event.target.value)}
            />
          </FormField>

          <FormField label="Shares filled" htmlFor="sharesFilled" error={errors.sharesFilled}>
            <FormInput
              id="sharesFilled"
              type="number"
              step="1"
              placeholder="300"
              value={fields.sharesFilled.value}
              onChange={(event) => fields.sharesFilled.onChange(event.target.value)}
            />
          </FormField>

          <FormField label="Stop loss" htmlFor="stopLoss" error={errors.stopLoss}>
            <FormInput
              id="stopLoss"
              type="number"
              step="0.01"
              placeholder="174.90"
              value={fields.stopLoss.value}
              onChange={(event) => fields.stopLoss.onChange(event.target.value)}
            />
          </FormField>

          <FormField label="Take profit" htmlFor="takeProfit" error={errors.takeProfit}>
            <FormInput
              id="takeProfit"
              type="number"
              step="0.01"
              placeholder="179.80"
              value={fields.takeProfit.value}
              onChange={(event) => fields.takeProfit.onChange(event.target.value)}
            />
          </FormField>

          <FormField
            label="Market condition"
            htmlFor="marketCondition"
            error={errors.marketCondition}
          >
            <FormInput
              id="marketCondition"
              placeholder="Strong tech momentum"
              autoComplete="off"
              value={fields.marketCondition.value}
              onChange={(event) => fields.marketCondition.onChange(event.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Entry reason" htmlFor="entryReason" error={errors.entryReason}>
          <FormTextarea
            id="entryReason"
            placeholder="Breakout above resistance with clean tape and volume confirmation."
            value={fields.entryReason.value}
            onChange={(event) => fields.entryReason.onChange(event.target.value)}
          />
        </FormField>

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted">
            {isSubmitSuccessful
              ? "Form validated successfully. Ready to connect to the backend route."
              : "Submitting is stubbed for now. This form is prepared for backend integration."}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center rounded-2xl bg-accent px-5 text-sm font-semibold text-accentForeground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save trade draft"}
          </button>
        </div>
      </form>
    </section>
  );
}
