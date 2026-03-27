"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { FormField } from "@/components/forms/form-field";
import { FormInput } from "@/components/forms/form-input";
import { FormSelect } from "@/components/forms/form-select";
import { FormTextarea } from "@/components/forms/form-textarea";

export interface ManualTradeEntry {
  ticker: string;
  side: "long" | "short";
  buyPrice: number | null;
  sellPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  emotion: string;
  notes: string;
}

type ManualTradeLogModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (trade: ManualTradeEntry) => void;
  initialData?: Partial<ManualTradeEntry>;
};

const defaultValues: ManualTradeEntry = {
  ticker: "",
  side: "long",
  buyPrice: null,
  sellPrice: null,
  stopLoss: null,
  takeProfit: null,
  emotion: "",
  notes: ""
};

export function ManualTradeLogModal({
  isOpen,
  onClose,
  onSubmit,
  initialData
}: ManualTradeLogModalProps) {
  const [formData, setFormData] = useState<ManualTradeEntry>({
    ...defaultValues,
    ...initialData
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        ...initialData
      }));
    }
  }, [initialData]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.ticker.trim()) {
      newErrors.ticker = "Ticker is required";
    } else if (!/^[A-Za-z.\-]+$/.test(formData.ticker)) {
      newErrors.ticker = "Invalid ticker format";
    }

    if (formData.buyPrice !== null && formData.buyPrice < 0) {
      newErrors.buyPrice = "Buy price must be positive";
    }

    if (formData.sellPrice !== null && formData.sellPrice < 0) {
      newErrors.sellPrice = "Sell price must be positive";
    }

    if (formData.stopLoss !== null && formData.stopLoss < 0) {
      newErrors.stopLoss = "Stop loss must be positive";
    }

    if (formData.takeProfit !== null && formData.takeProfit < 0) {
      newErrors.takeProfit = "Take profit must be positive";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      onSubmit(formData);
      // Reset form after successful submission
      setFormData({ ...defaultValues });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({ ...defaultValues });
    setErrors({});
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-panel p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Log Trade</h2>
          <button
            onClick={handleClose}
            className="rounded-lg p-2 hover:bg-panelElevated transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Ticker and Side */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Ticker" htmlFor="ticker" error={errors.ticker}>
              <FormInput
                id="ticker"
                placeholder="AAPL"
                value={formData.ticker.toUpperCase()}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    ticker: e.target.value.toUpperCase()
                  }))
                }
              />
            </FormField>

            <FormField label="Side" htmlFor="side">
              <FormSelect
                id="side"
                value={formData.side}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    side: e.target.value as "long" | "short"
                  }))
                }
              >
                <option value="long">Long</option>
                <option value="short">Short</option>
              </FormSelect>
            </FormField>
          </div>

          {/* Prices */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Buy Price" htmlFor="buyPrice" error={errors.buyPrice} hint="Optional">
              <FormInput
                id="buyPrice"
                type="number"
                step="0.01"
                placeholder="150.25"
                value={formData.buyPrice ?? ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    buyPrice: e.target.value ? parseFloat(e.target.value) : null
                  }))
                }
              />
            </FormField>

            <FormField label="Sell Price" htmlFor="sellPrice" error={errors.sellPrice} hint="Optional">
              <FormInput
                id="sellPrice"
                type="number"
                step="0.01"
                placeholder="155.50"
                value={formData.sellPrice ?? ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    sellPrice: e.target.value ? parseFloat(e.target.value) : null
                  }))
                }
              />
            </FormField>
          </div>

          {/* Stop Loss and Take Profit */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Stop Loss" htmlFor="stopLoss" error={errors.stopLoss} hint="Optional">
              <FormInput
                id="stopLoss"
                type="number"
                step="0.01"
                placeholder="148.50"
                value={formData.stopLoss ?? ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    stopLoss: e.target.value ? parseFloat(e.target.value) : null
                  }))
                }
              />
            </FormField>

            <FormField label="Take Profit" htmlFor="takeProfit" error={errors.takeProfit} hint="Optional">
              <FormInput
                id="takeProfit"
                type="number"
                step="0.01"
                placeholder="158.75"
                value={formData.takeProfit ?? ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    takeProfit: e.target.value ? parseFloat(e.target.value) : null
                  }))
                }
              />
            </FormField>
          </div>

          {/* Emotion */}
          <FormField label="Emotion" htmlFor="emotion" hint="Optional - e.g., confident, cautious, fearful">
            <FormTextarea
              id="emotion"
              placeholder="How do you feel about this trade?"
              rows={2}
              value={formData.emotion}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  emotion: e.target.value
                }))
              }
            />
          </FormField>

          {/* Notes */}
          <FormField label="Notes" htmlFor="notes" hint="Optional - trade setup, reasoning, context">
            <FormTextarea
              id="notes"
              placeholder="Any additional details about this trade..."
              rows={3}
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  notes: e.target.value
                }))
              }
            />
          </FormField>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg px-4 py-2 text-foreground border border-border hover:bg-panelElevated transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg px-4 py-2 bg-blue-500 text-white hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Logging..." : "Log Trade"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
