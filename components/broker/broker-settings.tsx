"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Shield,
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { cn } from "@/lib/utils";

type BrokerStatus = {
  connected: boolean;
  message?: string;
  account?: {
    id: string;
    status: string;
    currency: string;
    buyingPower: string;
    cash: string;
    portfolioValue: string;
    equity: string;
    daytradeCount: number;
    patternDayTrader: boolean;
  };
};

type BrokerConfigState = {
  provider: string;
  paper: boolean;
  enabled: boolean;
  syncIntervalMs: number;
  lastSyncAt: string | null;
  lastSyncError: string | null;
  hasApiKey: boolean;
  hasSecretKey: boolean;
  apiKeyPreview: string;
};

type SyncResult = {
  success: boolean;
  opened: string[];
  closed: string[];
  unchanged: string[];
  errors: string[];
};

export function BrokerSettings() {
  const [apiKey, setApiKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [paper, setPaper] = useState(true);
  const [enabled, setEnabled] = useState(false);

  const [config, setConfig] = useState<BrokerConfigState | null>(null);
  const [status, setStatus] = useState<BrokerStatus | null>(null);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Load current config on mount
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/broker/config");
        const data = (await res.json()) as BrokerConfigState;
        setConfig(data);
        setPaper(data.paper);
        setEnabled(data.enabled);
      } catch { /* ignore */ }
    }
    void load();
  }, []);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const body: Record<string, unknown> = { paper, enabled };
      if (apiKey.trim()) body.apiKey = apiKey.trim();
      if (secretKey.trim()) body.secretKey = secretKey.trim();

      const res = await fetch("/api/broker/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Failed to save");

      setConfig(data);
      setApiKey("");
      setSecretKey("");
      setMessage("Configuration saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  }, [apiKey, secretKey, paper, enabled]);

  const handleTestConnection = useCallback(async () => {
    setIsTesting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/broker/status");
      const data = (await res.json()) as BrokerStatus;
      setStatus(data);
    } catch {
      setStatus({ connected: false, message: "Network error" });
    } finally {
      setIsTesting(false);
    }
  }, []);

  const handleSync = useCallback(async () => {
    setIsSyncing(true);
    setSyncResult(null);
    setMessage(null);
    try {
      const res = await fetch("/api/broker/sync", { method: "POST" });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Sync failed");

      setSyncResult(data as SyncResult);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sync failed");
    } finally {
      setIsSyncing(false);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Connection status banner */}
      {status ? (
        <div
          className={cn(
            "rounded-2xl border p-4",
            status.connected
              ? "border-chartPositive/30 bg-chartPositive/10"
              : "border-chartNegative/30 bg-chartNegative/10"
          )}
        >
          <div className="flex items-center gap-3">
            {status.connected ? (
              <Wifi className="h-5 w-5 text-chartPositive" />
            ) : (
              <WifiOff className="h-5 w-5 text-chartNegative" />
            )}
            <div>
              <p
                className={cn(
                  "text-sm font-semibold",
                  status.connected ? "text-chartPositive" : "text-chartNegative"
                )}
              >
                {status.connected ? "Connected to Alpaca" : "Not connected"}
              </p>
              {status.message ? (
                <p className="text-xs text-muted">{status.message}</p>
              ) : null}
            </div>
          </div>

          {status.account ? (
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
              <div>
                <p className="text-muted">Portfolio</p>
                <p className="font-semibold text-foreground">
                  ${Number(status.account.portfolioValue).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted">Cash</p>
                <p className="font-semibold text-foreground">
                  ${Number(status.account.cash).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted">Buying power</p>
                <p className="font-semibold text-foreground">
                  ${Number(status.account.buyingPower).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted">Day trades</p>
                <p className="font-semibold text-foreground">
                  {status.account.daytradeCount}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* API key form */}
      <div className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="h-5 w-5 text-accent" />
          <h3 className="text-lg font-semibold text-foreground">Alpaca API Keys</h3>
        </div>

        <p className="text-sm text-muted mb-4">
          Get your keys from{" "}
          <a
            href="https://app.alpaca.markets/paper/dashboard/overview"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline underline-offset-2"
          >
            Alpaca Dashboard
          </a>
          . Paper keys are safe for testing — no real money involved.
        </p>

        {config?.hasApiKey ? (
          <div className="rounded-2xl border border-accent/20 bg-accent/10 px-4 py-3 mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              <p className="text-sm text-foreground">
                API key configured: <span className="font-mono text-xs text-muted">{config.apiKeyPreview}</span>
              </p>
            </div>
            <p className="text-xs text-muted mt-1">Enter new keys below to replace.</p>
          </div>
        ) : null}

        <div className="space-y-4">
          <div>
            <label htmlFor="broker-api-key" className="block text-sm font-medium text-foreground mb-1">
              API Key ID
            </label>
            <input
              id="broker-api-key"
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={config?.hasApiKey ? "••••••••" : "PKXXXXXXXXXXXXXXXX"}
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30"
            />
          </div>

          <div>
            <label htmlFor="broker-secret" className="block text-sm font-medium text-foreground mb-1">
              Secret Key
            </label>
            <input
              id="broker-secret"
              type="password"
              autoComplete="off"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder={config?.hasSecretKey ? "••••••••" : "Secret key"}
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={paper}
                onChange={(e) => setPaper(e.target.checked)}
                className="h-4 w-4 rounded border-border accent-accent"
              />
              <span className="text-sm text-foreground">Paper trading (sandbox)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-border accent-accent"
              />
              <span className="text-sm text-foreground">Auto-sync enabled</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={isSaving}
              className="rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save keys"}
            </button>

            <button
              type="button"
              onClick={() => void handleTestConnection()}
              disabled={isTesting}
              className="rounded-2xl border border-accent/30 bg-accent/10 px-5 py-2.5 text-sm font-semibold text-accent transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isTesting ? "Testing..." : "Test connection"}
            </button>
          </div>
        </div>

        {message ? (
          <div className="mt-4 rounded-2xl border border-border bg-panelElevated px-4 py-3 text-sm text-foreground">
            {message}
          </div>
        ) : null}
      </div>

      {/* Sync controls */}
      <div className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <RefreshCw className={cn("h-5 w-5 text-accent", isSyncing && "animate-spin")} />
            <h3 className="text-lg font-semibold text-foreground">Position sync</h3>
          </div>

          <button
            type="button"
            onClick={() => void handleSync()}
            disabled={isSyncing || !config?.hasApiKey}
            className="rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSyncing ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Syncing...
              </span>
            ) : (
              "Sync now"
            )}
          </button>
        </div>

        <p className="text-sm text-muted mb-3">
          Pulls your current Alpaca positions and syncs them into the journal trade context.
          New positions become open trades; closed positions get removed automatically.
        </p>

        {config?.lastSyncAt ? (
          <p className="text-xs text-muted">
            Last sync: {new Date(config.lastSyncAt).toLocaleString()}
            {config.lastSyncError ? (
              <span className="text-chartNegative ml-2">— {config.lastSyncError}</span>
            ) : null}
          </p>
        ) : null}

        {syncResult ? (
          <div className="mt-4 space-y-2">
            {syncResult.opened.length > 0 ? (
              <div className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-chartPositive" />
                <span className="text-foreground">
                  Opened: {syncResult.opened.join(", ")}
                </span>
              </div>
            ) : null}

            {syncResult.closed.length > 0 ? (
              <div className="flex items-start gap-2 text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 text-orange-400" />
                <span className="text-foreground">
                  Closed: {syncResult.closed.join(", ")}
                </span>
              </div>
            ) : null}

            {syncResult.unchanged.length > 0 ? (
              <div className="flex items-start gap-2 text-sm text-muted">
                <span className="mt-0.5 h-4 w-4 text-center">—</span>
                <span>Unchanged: {syncResult.unchanged.join(", ")}</span>
              </div>
            ) : null}

            {syncResult.errors.length > 0 ? (
              <div className="mt-2 rounded-2xl border border-chartNegative/30 bg-chartNegative/10 p-3 text-sm text-chartNegative">
                {syncResult.errors.map((e, i) => (
                  <p key={i}>{e}</p>
                ))}
              </div>
            ) : null}

            {syncResult.opened.length === 0 &&
              syncResult.closed.length === 0 &&
              syncResult.errors.length === 0 ? (
              <p className="text-sm text-muted">
                Everything is in sync — no changes needed.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Info card */}
      <div className="rounded-3xl border border-border bg-panelElevated p-5">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">How it works</p>
        <div className="mt-3 space-y-2 text-sm text-muted">
          <p>1. Enter your Alpaca API keys above (paper or live).</p>
          <p>2. Press <strong className="text-foreground">Test connection</strong> to verify.</p>
          <p>3. Press <strong className="text-foreground">Sync now</strong> or enable auto-sync.</p>
          <p>4. Open positions from Alpaca appear in journal → Recent trade context.</p>
          <p>5. When you close a position on Alpaca, the next sync removes it automatically.</p>
        </div>
      </div>
    </div>
  );
}
