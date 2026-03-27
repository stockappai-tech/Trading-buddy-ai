import { NextResponse } from "next/server";

import { UnauthorizedApiError, ValidationApiError } from "@/lib/api/errors";
import { fromUnknownError, successResponse } from "@/lib/api/responses";
import { withDb } from "@/lib/server/db";
import { createFallbackTrade, listFallbackTrades } from "@/lib/server/tradeFallbackStore";
import {
  CreateTradeValidationError,
  createTradeForUser,
  getRequestUserId
} from "@/lib/server/trades/create-trade";

type FallbackTradeRequestBody = {
  userId?: string;
  ticker?: string;
  side?: "long" | "short";
  status?: "planned" | "open" | "closed" | "canceled";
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const status = searchParams.get("status") as
    | FallbackTradeRequestBody["status"]
    | null;

  if (!process.env.DATABASE_URL) {
    if (!userId) {
      return NextResponse.json({ error: "userId required" }, { status: 400 });
    }

    const trades = await listFallbackTrades({ userId, status });
    return successResponse(trades);
  }

  const where = {
    ...(userId ? { userId } : {}),
    ...(status ? { status } : {}),
  };

  const trades = await withDb((db) =>
    db.trade.findMany({
      where,
      orderBy: {
        createdAt: "desc"
      },
      take: 25
    })
  );

  return successResponse(trades);
}

export async function POST(request: Request) {
  let payload: FallbackTradeRequestBody | null = null;

  try {
    payload = (await request.json()) as FallbackTradeRequestBody;

    if (!process.env.DATABASE_URL) {
      if (!payload.userId || !payload.ticker || !payload.side) {
        return NextResponse.json(
          { error: "userId, ticker, and side are required" },
          { status: 400 }
        );
      }

      const trade = await createFallbackTrade({
        userId: payload.userId,
        ticker: payload.ticker,
        side: payload.side,
        status: payload.status ?? "open",
        strategy: payload.strategy,
        plannedEntry: payload.plannedEntry,
        actualEntry: payload.actualEntry,
        stopLoss: payload.stopLoss,
        takeProfit: payload.takeProfit,
        sharesFilled: payload.sharesFilled,
        entryReason: payload.entryReason,
        marketCondition: payload.marketCondition,
        emotion: payload.emotion,
      });

      return successResponse(trade, 201);
    }

    const userIdResult = getRequestUserId(request.headers);

    if (!userIdResult.success) {
      return fromUnknownError(
        new UnauthorizedApiError(
          userIdResult.error.issues[0]?.message ?? "Missing user context."
        )
      );
    }

    const result = await createTradeForUser(userIdResult.data, payload);

    return successResponse(result.trade, 201);
  } catch (error) {
    if (error instanceof CreateTradeValidationError) {
      return fromUnknownError(new ValidationApiError(error.message, error.details));
    }

    return fromUnknownError(error);
  }
}
