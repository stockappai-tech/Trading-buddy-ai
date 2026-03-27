"use client";

import { useCallback, useEffect, useState } from "react";
import type { GoalAlert } from "@/components/live-session/GoalAlerts";
import type { SessionProcessingResult } from "@/lib/voice/types";

interface DailyGoals {
  maxTrades: number;
  profitTarget: number;
  maxLoss: number;
}

export function useGoalAlerts(
  sessionResult: SessionProcessingResult | null,
  dailyGoals: DailyGoals
) {
  const [alerts, setAlerts] = useState<GoalAlert[]>([]);
  const [achievedGoals, setAchievedGoals] = useState<Set<string>>(new Set());

  const calculateSessionPnL = useCallback((): number => {
    if (!sessionResult?.extractedData.trades) return 0;
    return sessionResult.extractedData.trades.reduce(
      (sum, trade) => sum + (trade.pnl || 0),
      0
    );
  }, [sessionResult]);

  useEffect(() => {
    if (
      !sessionResult?.extractedData.trades ||
      (dailyGoals.maxTrades === 0 && dailyGoals.profitTarget === 0 && dailyGoals.maxLoss === 0)
    ) {
      return;
    }

    const newAlerts: GoalAlert[] = [];
    const tradeCount = sessionResult.extractedData.trades.length;
    const sessionPnL = calculateSessionPnL();

    // Max trades
    if (dailyGoals.maxTrades > 0 && tradeCount >= dailyGoals.maxTrades) {
      const key = "maxTrades";
      if (!achievedGoals.has(key)) {
        newAlerts.push({
          id: `${key}_${Date.now()}`,
          type: tradeCount === dailyGoals.maxTrades ? "success" : "warning",
          reason: tradeCount === dailyGoals.maxTrades ? "trades_limit_reached" : "trades_limit_exceeded",
          title: tradeCount === dailyGoals.maxTrades ? "Trade Limit Reached" : "Trade Limit Exceeded",
          message:
            tradeCount === dailyGoals.maxTrades
              ? `You've reached your daily trade limit of ${dailyGoals.maxTrades} trades.`
              : `You've exceeded your daily trade limit by ${tradeCount - dailyGoals.maxTrades} trade(s).`,
          timestamp: new Date(),
          dismissed: false,
        });
        setAchievedGoals((prev) => new Set([...prev, key]));
      }
    }

    // Profit target
    if (dailyGoals.profitTarget > 0 && sessionPnL >= dailyGoals.profitTarget) {
      const key = "profitTarget";
      if (!achievedGoals.has(key)) {
        newAlerts.push({
          id: `${key}_${Date.now()}`,
          type: "success",
          reason: "profit_target_reached",
          title: "Profit Target Achieved!",
          message: `Congratulations! You've reached your profit target of $${dailyGoals.profitTarget.toFixed(2)}. Current P&L: $${sessionPnL.toFixed(2)}`,
          timestamp: new Date(),
          dismissed: false,
        });
        setAchievedGoals((prev) => new Set([...prev, key]));
      }
    }

    // Max loss
    if (dailyGoals.maxLoss > 0 && sessionPnL <= -dailyGoals.maxLoss) {
      const key = "maxLoss";
      if (!achievedGoals.has(key)) {
        newAlerts.push({
          id: `${key}_${Date.now()}`,
          type: "danger",
          reason: "loss_limit_exceeded",
          title: "Loss Limit Exceeded",
          message: `You've exceeded your maximum loss of $${dailyGoals.maxLoss.toFixed(2)}. Current P&L: $${sessionPnL.toFixed(2)}`,
          timestamp: new Date(),
          dismissed: false,
        });
        setAchievedGoals((prev) => new Set([...prev, key]));
      }
    } else if (dailyGoals.maxLoss > 0 && sessionPnL <= -(dailyGoals.maxLoss * 0.8)) {
      const key = "maxLoss_approaching";
      if (!achievedGoals.has(key)) {
        newAlerts.push({
          id: `${key}_${Date.now()}`,
          type: "warning",
          reason: "loss_approaching",
          title: "Approaching Loss Limit",
          message: `You're approaching your maximum loss limit. Current loss: $${Math.abs(sessionPnL).toFixed(2)} / $${dailyGoals.maxLoss.toFixed(2)}`,
          timestamp: new Date(),
          dismissed: false,
        });
        setAchievedGoals((prev) => new Set([...prev, key]));
      }
    }

    if (newAlerts.length > 0) {
      setAlerts((prev) => [...prev, ...newAlerts]);
    }
  }, [sessionResult?.extractedData.trades, dailyGoals, achievedGoals, calculateSessionPnL]);

  const handleDismissAlert = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, dismissed: true } : alert))
    );
  }, []);

  const handleClearAllAlerts = useCallback(() => {
    setAlerts((prev) => prev.map((alert) => ({ ...alert, dismissed: true })));
  }, []);

  return {
    alerts,
    calculateSessionPnL,
    handleDismissAlert,
    handleClearAllAlerts,
  };
}
