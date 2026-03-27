"use client";

import { Target, TrendingUp, DollarSign, TrendingDown, CheckCircle } from "lucide-react";

interface DailyGoals {
  maxTrades: number;
  profitTarget: number;
  maxLoss: number;
}

interface DailyGoalsProps {
  goals: DailyGoals;
  onGoalsChange: (goals: DailyGoals) => void;
  disabled?: boolean;
}

export function DailyGoalsSection({ goals, onGoalsChange, disabled = false }: DailyGoalsProps) {
  const handleMaxTradesChange = (value: string) => {
    const numValue = parseInt(value) || 0;
    onGoalsChange({
      ...goals,
      maxTrades: Math.max(0, Math.min(50, numValue)) // Limit between 0-50
    });
  };

  const handleProfitTargetChange = (value: string) => {
    const numValue = parseFloat(value) || 0;
    onGoalsChange({
      ...goals,
      profitTarget: Math.max(0, Math.min(10000, numValue)) // Limit between 0-10000
    });
  };

  const handleMaxLossChange = (value: string) => {
    const numValue = parseFloat(value) || 0;
    onGoalsChange({
      ...goals,
      maxLoss: Math.max(0, Math.min(10000, numValue)) // Limit between 0-10000
    });
  };

  // If recording is active and goals are set, show the visual dashboard banner
  if (disabled && (goals.maxTrades > 0 || goals.profitTarget > 0)) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-accent/10 via-accent/5 to-accent/10 border border-accent/20 shadow-lg transition-all duration-500 ease-out">
        {/* Animated background effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-accent/5 to-transparent animate-pulse opacity-50"></div>

        <div className="relative p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 shadow-sm animate-pulse">
                <Target className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Active Goals</h2>
                <p className="text-sm text-muted">Keep these targets in mind while trading</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-accent animate-pulse">
              <CheckCircle className="h-5 w-5" />
              <span className="text-sm font-medium">Session Active</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {goals.maxTrades > 0 && (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 transition-all duration-300 hover:bg-white/15 hover:scale-[1.02]">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 shadow-sm">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted">Max Trades</p>
                  <p className="text-2xl font-bold text-foreground">{goals.maxTrades}</p>
                </div>
              </div>
            )}

            {goals.profitTarget > 0 && (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 transition-all duration-300 hover:bg-white/15 hover:scale-[1.02]">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 shadow-sm">
                  <DollarSign className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted">Profit Target</p>
                  <p className="text-2xl font-bold text-foreground">${goals.profitTarget.toFixed(2)}</p>
                </div>
              </div>
            )}

            {goals.maxLoss > 0 && (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 transition-all duration-300 hover:bg-white/15 hover:scale-[1.02]">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 shadow-sm">
                  <TrendingDown className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted">Max Loss</p>
                  <p className="text-2xl font-bold text-foreground">${goals.maxLoss.toFixed(2)}</p>
                </div>
              </div>
            )}
          </div>

          {/* Progress indicators could be added here in the future */}
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-xs text-muted text-center animate-pulse">
              Stay disciplined and focused on your goals
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Setup mode: Input fields for setting goals
  return (
    <div className="surface-card glass-highlight rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
          <Target className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Daily Goals</h2>
          <p className="text-sm text-muted">Set your trading targets for this session</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <TrendingUp className="h-4 w-4" />
            Max Trades
          </label>
          <input
            type="number"
            value={goals.maxTrades || ""}
            onChange={(e) => handleMaxTradesChange(e.target.value)}
            disabled={disabled}
            min="0"
            max="50"
            placeholder="e.g., 10"
            className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <p className="text-xs text-muted">Maximum number of trades for today</p>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <DollarSign className="h-4 w-4" />
            Profit Target
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">$</span>
            <input
              type="number"
              value={goals.profitTarget || ""}
              onChange={(e) => handleProfitTargetChange(e.target.value)}
              disabled={disabled}
              min="0"
              max="10000"
              step="0.01"
              placeholder="e.g., 500.00"
              className="w-full rounded-lg border border-white/20 bg-white/5 pl-7 pr-3 py-2 text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-muted">Daily profit target in dollars</p>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <TrendingDown className="h-4 w-4" />
            Max Loss
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">$</span>
            <input
              type="number"
              value={goals.maxLoss || ""}
              onChange={(e) => handleMaxLossChange(e.target.value)}
              disabled={disabled}
              min="0"
              max="10000"
              step="0.01"
              placeholder="e.g., 200.00"
              className="w-full rounded-lg border border-white/20 bg-white/5 pl-7 pr-3 py-2 text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-muted">Maximum loss allowed for today</p>
        </div>
      </div>

      {(goals.maxTrades > 0 || goals.profitTarget > 0 || goals.maxLoss > 0) && (
        <div className="mt-4 rounded-lg bg-accent/5 p-3">
          <p className="text-sm text-accent">
            🎯 Goal: {goals.maxTrades > 0 && `${goals.maxTrades} trades`}
            {goals.maxTrades > 0 && goals.profitTarget > 0 && " and "}
            {goals.profitTarget > 0 && `$${goals.profitTarget.toFixed(2)} profit`}
          </p>
        </div>
      )}
    </div>
  );
}