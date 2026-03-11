import { TradeEventType, type Prisma, type PrismaClient, type Trade } from "@prisma/client";

type DbClient = PrismaClient | Prisma.TransactionClient;

export type TradeEventInput = {
  tradeId: string;
  eventType: TradeEventType;
  price?: number | string | Prisma.Decimal | null;
  shares?: number | string | Prisma.Decimal | null;
  note?: string | null;
};

type TradeUpdateEventSource = {
  actualEntry?: number | null;
  stopLoss?: number | null;
  takeProfit?: number | null;
  sharesFilled?: number | null;
  status?: "planned" | "open" | "closed" | "canceled" | null;
  note?: string | null;
};

function hasChangedNumber(
  nextValue: number | null | undefined,
  previousValue: Prisma.Decimal | null
) {
  if (nextValue === undefined) {
    return false;
  }

  if (nextValue === null && previousValue === null) {
    return false;
  }

  if (nextValue === null || previousValue === null) {
    return true;
  }

  return Number(previousValue) !== nextValue;
}

export async function createTradeEvent(db: DbClient, input: TradeEventInput) {
  return db.tradeEvent.create({
    data: {
      tradeId: input.tradeId,
      eventType: input.eventType,
      price: input.price ?? null,
      shares: input.shares ?? null,
      note: input.note ?? null
    }
  });
}

export async function createTradeEvents(db: DbClient, inputs: TradeEventInput[]) {
  if (inputs.length === 0) {
    return [];
  }

  return Promise.all(inputs.map((input) => createTradeEvent(db, input)));
}

export function buildTradeUpdateEvents(
  existingTrade: Trade,
  update: TradeUpdateEventSource
): TradeEventInput[] {
  const events: TradeEventInput[] = [];

  if (
    update.status === "open" &&
    existingTrade.status !== "open" &&
    update.actualEntry !== undefined
  ) {
      events.push({
        tradeId: existingTrade.id,
        eventType: TradeEventType.TRADE_OPENED,
        price: update.actualEntry,
        shares: update.sharesFilled ?? existingTrade.sharesFilled,
        note: null
    });
  }

  if (hasChangedNumber(update.stopLoss, existingTrade.stopLoss)) {
    events.push({
      tradeId: existingTrade.id,
      eventType: TradeEventType.STOP_MOVED,
      price: update.stopLoss ?? null,
      note: null
    });
  }

  if (hasChangedNumber(update.takeProfit, existingTrade.takeProfit)) {
    events.push({
      tradeId: existingTrade.id,
      eventType: TradeEventType.TARGET_CHANGED,
      price: update.takeProfit ?? null,
      note: null
    });
  }

  if (update.sharesFilled !== undefined && existingTrade.sharesFilled !== null) {
    const previousShares = Number(existingTrade.sharesFilled);

    if (update.sharesFilled > previousShares) {
      events.push({
        tradeId: existingTrade.id,
        eventType: TradeEventType.SHARES_ADDED,
        shares: update.sharesFilled - previousShares,
        note: null
      });
    }

    if (update.sharesFilled < previousShares) {
      events.push({
        tradeId: existingTrade.id,
        eventType: TradeEventType.SHARES_REDUCED,
        shares: previousShares - update.sharesFilled,
        note: null
      });
    }
  }

  if (
    update.status === "closed" &&
    existingTrade.status !== "closed"
  ) {
    events.push({
      tradeId: existingTrade.id,
      eventType: TradeEventType.FULL_EXIT,
      price: null,
      shares: update.sharesFilled ?? existingTrade.sharesFilled,
      note: null
    });
  }

  if (update.note && update.note.trim().length > 0) {
    events.push({
      tradeId: existingTrade.id,
      eventType: TradeEventType.NOTE_ADDED,
      note: update.note.trim()
    });
  }

  return events;
}
