"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { FormField } from "@/components/forms/form-field";
import { FormInput } from "@/components/forms/form-input";
import { FormSelect } from "@/components/forms/form-select";
import { FormTextarea } from "@/components/forms/form-textarea";
import { cn } from "@/lib/utils";
import { tradeSideSchema } from "@/lib/validators/trade";
import type { VoiceTranscriptProcessingResult } from "@/lib/voice/types";

const emotionOptions = [
  "Calm",
  "Focused",
  "Confident",
  "Nervous",
  "Hesitant",
  "Frustrated",
  "Fearful",
  "Greedy",
  "Impulsive"
] as const;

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
  marketCondition: z.string().trim().max(250, "Market condition must be 250 characters or fewer.").optional().or(z.literal("")),
  emotion: z.string().trim().max(64, "Emotion must be 64 characters or fewer.").optional().or(z.literal(""))
});

export type TradeFormValues = z.infer<typeof tradeFormSchema>;
type TradeFormErrors = Partial<Record<keyof TradeFormValues, string>>;

type TradeFormProps = {
  prefill?: Partial<TradeFormValues> | null;
  prefillLabel?: string | null;
  processedResult?: VoiceTranscriptProcessingResult | null;
};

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
  marketCondition: "",
  emotion: ""
};

function optionalNumber(value: string) {
  if (value === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function buildTranscriptFromValues(values: TradeFormValues) {
  return [
    values.ticker && values.side ? `${values.ticker} ${values.side}` : values.ticker,
    values.actualEntry !== undefined ? `entry ${values.actualEntry}` : undefined,
    values.plannedEntry !== undefined ? `planned ${values.plannedEntry}` : undefined,
    values.stopLoss !== undefined ? `stop ${values.stopLoss}` : undefined,
    values.takeProfit !== undefined ? `target ${values.takeProfit}` : undefined,
    values.sharesFilled !== undefined ? `${values.sharesFilled} shares` : undefined,
    values.strategy ? `${values.strategy} setup` : undefined,
    values.emotion ? `feeling ${values.emotion}` : undefined,
    values.entryReason ? values.entryReason : undefined,
  ]
    .filter(Boolean)
    .join(", ");
}

function buildSessionPayload(
  values: TradeFormValues,
  processedResult?: VoiceTranscriptProcessingResult | null
) {
  const transcript = processedResult?.transcript || buildTranscriptFromValues(values);
  const action = values.side === "long" ? "long" : "short";
  const entryPrice = values.actualEntry ?? values.plannedEntry;

  return {
    userId: "user_123",
    transcript,
    extractedData: {
      trades: [
        {
          ticker: values.ticker,
          action,
          price: entryPrice,
          stopLoss: values.stopLoss,
          takeProfit: values.takeProfit,
        },
      ],
      emotions: values.emotion ? [values.emotion] : [],
      notes: [values.entryReason, values.marketCondition].filter(Boolean),
    },
    summary: `${values.ticker} ${values.side} journal entry saved${entryPrice !== undefined ? ` at ${entryPrice}` : ""}.`,
    conclusions: [
      values.strategy ? `Strategy: ${values.strategy}` : null,
      values.marketCondition ? `Market: ${values.marketCondition}` : null,
      values.entryReason ? `Reason: ${values.entryReason}` : null,
    ].filter(Boolean),
    markdownDebrief: `## Journal Entry\n\n- Ticker: ${values.ticker}\n- Side: ${values.side}\n- Entry: ${entryPrice ?? "Not set"}\n- Stop: ${values.stopLoss ?? "Not set"}\n- Target: ${values.takeProfit ?? "Not set"}\n- Emotion: ${values.emotion || "Not set"}`,
    overallEmotion: values.emotion || undefined,
  };
}

function buildOpenTradePayload(values: TradeFormValues) {
  const entryPrice = values.actualEntry ?? values.plannedEntry;

  if (entryPrice === undefined) {
    return null;
  }

  return {
    userId: "user_123",
    ticker: values.ticker,
    side: values.side,
    status: "open" as const,
    strategy: values.strategy || null,
    plannedEntry: values.plannedEntry ?? entryPrice,
    actualEntry: entryPrice,
    stopLoss: values.stopLoss,
    takeProfit: values.takeProfit,
    sharesFilled: values.sharesFilled,
    entryReason: values.entryReason || null,
    marketCondition: values.marketCondition || null,
    emotion: values.emotion || null,
  };
}

export function TradeForm({ prefill, prefillLabel, processedResult }: TradeFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<TradeFormValues>(defaultValues);
  const [errors, setErrors] = useState<TradeFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitSuccessful, setIsSubmitSuccessful] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) {
      return;
    }

    setValues((current) => ({
      ...current,
      ...Object.fromEntries(
        Object.entries(prefill).filter(([, value]) => value !== undefined)
      ),
    }));
    setErrors({});
    setIsSubmitSuccessful(false);
  }, [prefill]);

  const fields = useMemo(
    () => ({
      ticker: {
        value: values.ticker,
        onChange: (value: string) =>
          setValues((current) => ({ ...current, ticker: value.toUpperCase() }))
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
      },
      emotion: {
        value: values.emotion ?? "",
        onChange: (value: string) =>
          setValues((current) => ({ ...current, emotion: value }))
      }
    }),
    [values]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setIsSubmitSuccessful(false);
    setSubmitMessage(null);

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
    try {
      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildSessionPayload(result.data, processedResult)),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || "Failed to save journal entry");
      }

      const openTradePayload = buildOpenTradePayload(result.data);

      if (openTradePayload) {
        const tradeResponse = await fetch("/api/trades", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(openTradePayload),
        });

        const tradePayload = await tradeResponse.json();
        if (!tradeResponse.ok) {
          throw new Error(
            tradePayload?.error?.message ?? tradePayload?.error ?? "Failed to create open trade"
          );
        }
      }

      setValues(defaultValues);
      setIsSubmitSuccessful(true);
      setSubmitMessage("Saved to history and open trades.");

      if (payload?.session?.id) {
        router.push(`/history/${payload.session.id}`);
        router.refresh();
      }
    } catch (error) {
      setSubmitMessage(error instanceof Error ? error.message : "Failed to save journal entry");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">Trade entry form</h2>
        <p className="text-sm text-muted">
          Built with TypeScript and Zod validation so it can post directly to the trade API later.
        </p>
      </div>

      {prefillLabel ? (
        <div className="mt-4 rounded-2xl border border-accent/20 bg-accent/10 px-4 py-3">
          <p className="text-sm font-medium text-foreground">{prefillLabel}</p>
          <p className="mt-1 text-xs text-muted">
            Parsed fields were pushed into the form automatically. Review and adjust before saving.
          </p>
        </div>
      ) : null}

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

        <div className="rounded-3xl border border-border bg-panelElevated p-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">Emotion tab</h3>
            <p className="text-sm text-muted">
              Tag the dominant feeling around the trade so review data stays psychologically useful.
            </p>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {emotionOptions.map((emotion) => {
              const isSelected = fields.emotion.value === emotion;

              return (
                <button
                  key={emotion}
                  type="button"
                  onClick={() => fields.emotion.onChange(isSelected ? "" : emotion)}
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all",
                    isSelected
                      ? "border-accent/25 bg-accent/12 text-foreground"
                      : "border-border bg-panel text-muted hover:border-accent/20 hover:bg-accent/5 hover:text-foreground"
                  )}
                >
                  {emotion}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
            <span>
              {fields.emotion.value ? `Selected: ${fields.emotion.value}` : "No emotion selected yet"}
            </span>
            {fields.emotion.value ? (
              <button
                type="button"
                onClick={() => fields.emotion.onChange("")}
                className="text-accent transition-opacity hover:opacity-80"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted">
            {isSubmitSuccessful
              ? (submitMessage ?? "Saved to history.")
              : submitMessage ?? "Saving creates a session record that appears in History."}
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
