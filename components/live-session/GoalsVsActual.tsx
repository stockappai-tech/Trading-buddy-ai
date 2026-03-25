"use client";

import { Target, TrendingUp, TrendingDown, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyGoals {
  maxTrades: number;
  profitTarget: number;
}

interface SessionResults {
  extractedData: {
    trades?: Array<{
      ticker?: string;
      action?: string;
      price?: number;
      buyPrice?: number;
      sellPrice?: number;
      stopLoss?: number;
      takeProfit?: number;
      pnl?: number;
    }>;
  };
}

interface GoalsVsActualProps {
  goals: DailyGoals;
  sessionResults: SessionResults;
}

export function GoalsVsActual({ goals, sessionResults }: GoalsVsActualProps) {
  // Calculate actual results from session data
  const actualTrades = sessionResults.extractedData.trades?.length || 0;

  // For PnL calculation, we'll use a simplified approach
  // In a real implementation, this would come from actual trade results
  // For now, we'll simulate based on trade data or show as N/A
  const actualPnL = calculatePnL(sessionResults.extractedData.trades);

  const goalsMet = {
    maxTrades: goals.maxTrades === 0 || actualTrades <= goals.maxTrades,
    profitTarget: goals.profitTarget === 0 || actualPnL >= goals.profitTarget
  };

  const allGoalsMet = goalsMet.maxTrades && goalsMet.profitTarget;

  return (
    <div className="surface-card glass-highlight rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full",
          allGoalsMet ? "bg-green-500/20" : "bg-red-500/20"
        )}>
          <Target className={cn(
            "h-5 w-5",
            allGoalsMet ? "text-green-500" : "text-red-500"
          )} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Goals vs Actual</h2>
          <p className="text-sm text-muted">How your session performed against your targets</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Max Trades Goal */}
        {goals.maxTrades > 0 && (
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Max Trades</span>
              {goalsMet.maxTrades ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
            </div>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-foreground">{actualTrades}</span>
              <span className="text-sm text-muted mb-1">of {goals.maxTrades} limit</span>
            </div>
            <div className="mt-2">
              <div className={cn(
                "text-xs px-2 py-1 rounded-full inline-flex items-center gap-1",
                goalsMet.maxTrades
                  ? "bg-green-500/20 text-green-400"
                  : "bg-red-500/20 text-red-400"
              )}>
                {goalsMet.maxTrades ? "✓ Within limit" : "✗ Exceeded limit"}
              </div>
            </div>
          </div>
        )}

        {/* Profit Target Goal */}
        {goals.profitTarget > 0 && (
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Profit Target</span>
              {goalsMet.profitTarget ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
            </div>
            <div className="flex items-end gap-2">
              <span className={cn(
                "text-2xl font-bold",
                actualPnL >= 0 ? "text-green-500" : "text-red-500"
              )}>
                ${actualPnL >= 0 ? '+' : ''}{actualPnL.toFixed(2)}
              </span>
              <span className="text-sm text-muted mb-1">of ${goals.profitTarget.toFixed(2)} target</span>
            </div>
            <div className="mt-2">
              <div className={cn(
                "text-xs px-2 py-1 rounded-full inline-flex items-center gap-1",
                goalsMet.profitTarget
                  ? "bg-green-500/20 text-green-400"
                  : "bg-red-500/20 text-red-400"
              )}>
                {goalsMet.profitTarget ? "✓ Target achieved" : "✗ Target missed"}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Overall Assessment */}
      <div className="mt-6 pt-4 border-t border-white/10">
        <div className={cn(
          "p-3 rounded-lg text-center",
          allGoalsMet
            ? "bg-green-500/10 border border-green-500/20"
            : "bg-red-500/10 border border-red-500/20"
        )}>
          <p className={cn(
            "text-sm font-medium",
            allGoalsMet ? "text-green-400" : "text-red-400"
          )}>
            {allGoalsMet
              ? "🎉 Excellent! You achieved all your daily goals!"
              : "📊 Keep working on your discipline. Review what went well and what to improve."
            }
          </p>
        </div>
      </div>
    </div>
  );
}

// Helper function to calculate PnL from trade data
function calculatePnL(trades?: Array<{
  ticker?: string;
  action?: string;
  price?: number;
  buyPrice?: number;
  sellPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  pnl?: number;
}>): number {
  if (!trades || trades.length === 0) return 0;

  // Sum up the P&L from all completed trades
  const totalPnL = trades.reduce((sum, trade) => {
    return sum + (trade.pnl || 0);
  }, 0);

  return Math.round(totalPnL * 100) / 100; // Round to 2 decimal places
}