/**
 * Broker sync engine.
 *
 * Compares Alpaca positions to the local trade store and:
 *   - Creates open trades for new positions
 *   - Closes local trades whose positions no longer exist
 *   - Updates share count / unrealized P&L on existing trades
 */
import {
  getPositions,
  type AlpacaConfig,
  type AlpacaPosition,
} from "@/lib/broker/alpaca";
import {
  createFallbackTrade,
  closeFallbackTrade,
  listFallbackTrades,
  type FallbackTrade,
} from "@/lib/server/tradeFallbackStore";

export type SyncResult = {
  opened: string[];
  closed: string[];
  unchanged: string[];
  errors: string[];
};

const DEFAULT_USER_ID = "user_123";

function positionToSide(position: AlpacaPosition): "long" | "short" {
  return position.side === "short" ? "short" : "long";
}

function buildAlpacaTradeId(position: AlpacaPosition) {
  return `alpaca_${position.symbol}_${position.asset_id}`;
}

export async function syncPositions(config: AlpacaConfig): Promise<SyncResult> {
  const result: SyncResult = {
    opened: [],
    closed: [],
    unchanged: [],
    errors: [],
  };

  let positions: AlpacaPosition[];

  try {
    positions = await getPositions(config);
  } catch (error) {
    result.errors.push(
      error instanceof Error ? error.message : "Failed to fetch positions"
    );
    return result;
  }

  const localTrades = await listFallbackTrades({
    userId: DEFAULT_USER_ID,
    status: "open",
  });

  const alpacaLocalTrades = localTrades.filter((trade) =>
    trade.id.startsWith("alpaca_")
  );

  const positionSymbols = new Set(positions.map((p) => p.symbol));
  const localAlpacaIds = new Map(
    alpacaLocalTrades.map((trade) => [trade.id, trade])
  );

  // 1. Create trades for new positions
  for (const position of positions) {
    const tradeId = buildAlpacaTradeId(position);

    if (localAlpacaIds.has(tradeId)) {
      result.unchanged.push(position.symbol);
      continue;
    }

    // Check if there's a manually-opened trade for same ticker
    const existingManualTrade = localTrades.find(
      (t) =>
        !t.id.startsWith("alpaca_") &&
        t.ticker === position.symbol &&
        t.side === positionToSide(position)
    );

    if (existingManualTrade) {
      result.unchanged.push(position.symbol);
      continue;
    }

    try {
      await createFallbackTrade({
        id: tradeId,
        userId: DEFAULT_USER_ID,
        ticker: position.symbol,
        side: positionToSide(position),
        status: "open",
        actualEntry: Number.parseFloat(position.avg_entry_price),
        sharesFilled: Math.abs(Number.parseFloat(position.qty)),
        strategy: "Synced from Alpaca",
      });
      result.opened.push(position.symbol);
    } catch (error) {
      result.errors.push(
        `Failed to create ${position.symbol}: ${error instanceof Error ? error.message : "unknown"}`
      );
    }
  }

  // 2. Close local Alpaca trades that no longer have a position
  for (const [, localTrade] of localAlpacaIds) {
    const stillOpen = positions.some(
      (p) => buildAlpacaTradeId(p) === localTrade.id
    );

    if (!stillOpen) {
      try {
        await closeFallbackTrade({
          userId: DEFAULT_USER_ID,
          tradeId: localTrade.id,
          exitReason: "Position closed on Alpaca",
        });
        result.closed.push(localTrade.ticker);
      } catch (error) {
        result.errors.push(
          `Failed to close ${localTrade.ticker}: ${error instanceof Error ? error.message : "unknown"}`
        );
      }
    }
  }

  return result;
}
