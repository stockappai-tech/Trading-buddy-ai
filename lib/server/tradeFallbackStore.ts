import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { mockTrades } from "@/lib/mock-data";

export type FallbackTrade = {
  id: string;
  userId: string;
  ticker: string;
  side: "long" | "short";
  status: "planned" | "open" | "closed" | "canceled";
  strategy: string | null;
  plannedEntry: number | null;
  actualEntry: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  sharesFilled: number | null;
  entryReason: string | null;
  marketCondition: string | null;
  currentEmotion: string | null;
  averageExitPrice: number | null;
  realizedPnl: number | null;
  exitReason: string | null;
  openedAt: Date | null;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type StoredFallbackTrade = Omit<
  FallbackTrade,
  "openedAt" | "closedAt" | "createdAt" | "updatedAt"
> & {
  openedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type TradeFilter = {
  userId: string;
  status?: FallbackTrade["status"] | null;
};

type CreateTradeInput = {
  userId: string;
  ticker: string;
  side: "long" | "short";
  status?: FallbackTrade["status"];
  strategy?: string | null;
  plannedEntry?: number | null;
  actualEntry?: number | null;
  stopLoss?: number | null;
  takeProfit?: number | null;
  sharesFilled?: number | null;
  entryReason?: string | null;
  marketCondition?: string | null;
  emotion?: string | null;
};

type CloseTradeInput = {
  userId: string;
  tradeId: string;
  averageExitPrice?: number | null;
  realizedPnl?: number | null;
  exitReason?: string | null;
  closedAt?: string | null;
};

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "trades.json");

function toStoredTrade(trade: FallbackTrade): StoredFallbackTrade {
  return {
    ...trade,
    openedAt: trade.openedAt?.toISOString() ?? null,
    closedAt: trade.closedAt?.toISOString() ?? null,
    createdAt: trade.createdAt.toISOString(),
    updatedAt: trade.updatedAt.toISOString(),
  };
}

function toFallbackTrade(trade: StoredFallbackTrade): FallbackTrade {
  return {
    ...trade,
    openedAt: trade.openedAt ? new Date(trade.openedAt) : null,
    closedAt: trade.closedAt ? new Date(trade.closedAt) : null,
    createdAt: new Date(trade.createdAt),
    updatedAt: new Date(trade.updatedAt),
  };
}

function buildSeedTrades(): FallbackTrade[] {
  const now = new Date();

  return mockTrades.map((trade, index) => {
    const normalizedStatus = trade.status.toLowerCase() as FallbackTrade["status"];
    const entry = Number.parseFloat(trade.entry.replace(/[^0-9.]/g, ""));
    const stopLoss = Number.parseFloat(trade.stopLoss.replace(/[^0-9.]/g, ""));
    const takeProfit = Number.parseFloat(trade.takeProfit.replace(/[^0-9.]/g, ""));

    return {
      id: trade.id,
      userId: "user_123",
      ticker: trade.ticker,
      side: trade.side.toLowerCase() === "short" ? "short" : "long",
      status: normalizedStatus,
      strategy: trade.strategy,
      plannedEntry: Number.isFinite(entry) ? entry : null,
      actualEntry: normalizedStatus === "open" ? entry : null,
      stopLoss: Number.isFinite(stopLoss) ? stopLoss : null,
      takeProfit: Number.isFinite(takeProfit) ? takeProfit : null,
      sharesFilled: null,
      entryReason: null,
      marketCondition: null,
      currentEmotion: trade.emotion || null,
      averageExitPrice: null,
      realizedPnl: null,
      exitReason: null,
      openedAt: normalizedStatus === "open" ? now : null,
      closedAt: normalizedStatus === "closed" ? now : null,
      createdAt: new Date(now.getTime() - index * 60_000),
      updatedAt: new Date(now.getTime() - index * 60_000),
    };
  });
}

async function ensureStoreDir() {
  await mkdir(STORE_DIR, { recursive: true });
}

async function readStoredTrades(): Promise<FallbackTrade[]> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoredFallbackTrade[];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map(toFallbackTrade);
  } catch {
    return [];
  }
}

async function writeStoredTrades(trades: FallbackTrade[]) {
  await ensureStoreDir();
  await writeFile(
    STORE_FILE,
    JSON.stringify(trades.map(toStoredTrade), null, 2),
    "utf8"
  );
}

function mergeTrades(stored: FallbackTrade[]) {
  const byId = new Map<string, FallbackTrade>();

  for (const trade of [...buildSeedTrades(), ...stored]) {
    byId.set(trade.id, trade);
  }

  return [...byId.values()].sort(
    (left, right) => right.updatedAt.getTime() - left.updatedAt.getTime()
  );
}

export async function listFallbackTrades(filter: TradeFilter): Promise<FallbackTrade[]> {
  const stored = await readStoredTrades();

  return mergeTrades(stored).filter((trade) => {
    if (trade.userId !== filter.userId) {
      return false;
    }

    if (filter.status && trade.status !== filter.status) {
      return false;
    }

    return true;
  });
}

export async function createFallbackTrade(input: CreateTradeInput & { id?: string }): Promise<FallbackTrade> {
  const now = new Date();
  const status = input.status ?? "open";
  const actualEntry = input.actualEntry ?? input.plannedEntry ?? null;

  const trade: FallbackTrade = {
    id: input.id ?? `trade_${crypto.randomUUID()}`,
    userId: input.userId,
    ticker: input.ticker.toUpperCase(),
    side: input.side,
    status,
    strategy: input.strategy ?? null,
    plannedEntry: input.plannedEntry ?? actualEntry,
    actualEntry,
    stopLoss: input.stopLoss ?? null,
    takeProfit: input.takeProfit ?? null,
    sharesFilled: input.sharesFilled ?? null,
    entryReason: input.entryReason ?? null,
    marketCondition: input.marketCondition ?? null,
    currentEmotion: input.emotion ?? null,
    averageExitPrice: null,
    realizedPnl: null,
    exitReason: null,
    openedAt: status === "open" ? now : null,
    closedAt: status === "closed" ? now : null,
    createdAt: now,
    updatedAt: now,
  };

  const stored = await readStoredTrades();
  stored.unshift(trade);
  await writeStoredTrades(stored);

  return trade;
}

export async function closeFallbackTrade(input: CloseTradeInput): Promise<FallbackTrade> {
  const stored = await readStoredTrades();
  const combined = mergeTrades(stored);
  const existingTrade = combined.find(
    (trade) => trade.id === input.tradeId && trade.userId === input.userId
  );

  if (!existingTrade) {
    throw new Error("Trade not found");
  }

  const closedAt = input.closedAt ? new Date(input.closedAt) : new Date();
  const updatedTrade: FallbackTrade = {
    ...existingTrade,
    status: "closed",
    averageExitPrice: input.averageExitPrice ?? existingTrade.averageExitPrice,
    realizedPnl: input.realizedPnl ?? existingTrade.realizedPnl,
    exitReason: input.exitReason ?? existingTrade.exitReason,
    closedAt,
    updatedAt: closedAt,
  };

  const nextStored = stored.filter((trade) => trade.id !== input.tradeId);
  nextStored.unshift(updatedTrade);
  await writeStoredTrades(nextStored);

  return updatedTrade;
}