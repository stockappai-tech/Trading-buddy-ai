"use client";

import { AlertCircle, TrendingUp, TrendingDown, Target, X } from "lucide-react";

export type AlertType = "success" | "warning" | "danger";
export type AlertReason = "trades_limit_reached" | "trades_limit_exceeded" | "profit_target_reached" | "loss_limit_exceeded" | "loss_approaching";

export interface GoalAlert {
  id: string;
  type: AlertType;
  reason: AlertReason;
  title: string;
  message: string;
  timestamp: Date;
  dismissed: boolean;
}

interface GoalAlertsProps {
  alerts: GoalAlert[];
  onDismiss: (id: string) => void;
  onClearAll?: () => void;
}

const alertConfig = {
  trades_limit_reached: {
    type: "success" as AlertType,
    icon: Target,
    bgClass: "bg-green-50 border-green-200",
    textClass: "text-green-900",
    titleClass: "text-green-800",
    iconClass: "text-green-600"
  },
  trades_limit_exceeded: {
    type: "warning" as AlertType,
    icon: AlertCircle,
    bgClass: "bg-orange-50 border-orange-200",
    textClass: "text-orange-900",
    titleClass: "text-orange-800",
    iconClass: "text-orange-600"
  },
  profit_target_reached: {
    type: "success" as AlertType,
    icon: TrendingUp,
    bgClass: "bg-green-50 border-green-200",
    textClass: "text-green-900",
    titleClass: "text-green-800",
    iconClass: "text-green-600"
  },
  loss_limit_exceeded: {
    type: "danger" as AlertType,
    icon: TrendingDown,
    bgClass: "bg-red-50 border-red-200",
    textClass: "text-red-900",
    titleClass: "text-red-800",
    iconClass: "text-red-600"
  },
  loss_approaching: {
    type: "warning" as AlertType,
    icon: AlertCircle,
    bgClass: "bg-yellow-50 border-yellow-200",
    textClass: "text-yellow-900",
    titleClass: "text-yellow-800",
    iconClass: "text-yellow-600"
  }
};

export function GoalAlerts({ alerts, onDismiss, onClearAll }: GoalAlertsProps) {
  const activeAlerts = alerts.filter((a) => !a.dismissed);

  if (activeAlerts.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm space-y-3 max-h-[70vh] overflow-y-auto">
      {activeAlerts.map((alert) => {
        const config = alertConfig[alert.reason];
        const IconComponent = config.icon;

        return (
          <div
            key={alert.id}
            className={`rounded-lg border p-4 shadow-lg animate-in slide-in-from-right ${config.bgClass}`}
          >
            <div className="flex items-start gap-3">
              <IconComponent className={`h-5 w-5 flex-shrink-0 mt-0.5 ${config.iconClass}`} />
              <div className="flex-1">
                <h3 className={`font-semibold ${config.titleClass}`}>{alert.title}</h3>
                <p className={`text-sm mt-1 ${config.textClass}`}>{alert.message}</p>
              </div>
              <button
                onClick={() => onDismiss(alert.id)}
                className={`flex-shrink-0 p-1 hover:bg-black/10 rounded ${config.textClass}`}
                aria-label="Dismiss alert"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
