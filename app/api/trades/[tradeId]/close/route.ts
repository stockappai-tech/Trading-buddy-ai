import { NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/server/trades/create-trade";
import { closeFallbackTrade } from "@/lib/server/tradeFallbackStore";
import {
  closeTradeForUser,
  CloseTradeValidationError,
  parseTradeId,
  TradeToCloseNotFoundError
} from "@/lib/server/trades/close-trade";

type RouteContext = {
  params: Promise<{
    tradeId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  let payload: Record<string, unknown> | null = null;

  try {
    payload = (await request.json()) as Record<string, unknown>;

    if (!process.env.DATABASE_URL) {
      const { tradeId } = await context.params;
      const userId = request.headers.get("x-user-id") ??
        (typeof payload.userId === "string" ? payload.userId : null);

      if (!userId) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "UNAUTHORIZED",
              message: "Missing user context."
            }
          },
          { status: 401 }
        );
      }

      const trade = await closeFallbackTrade({
        userId,
        tradeId,
        averageExitPrice:
          typeof payload.averageExitPrice === "number" ? payload.averageExitPrice : null,
        realizedPnl: typeof payload.realizedPnl === "number" ? payload.realizedPnl : null,
        exitReason: typeof payload.exitReason === "string" ? payload.exitReason : null,
        closedAt: typeof payload.closedAt === "string" ? payload.closedAt : null,
      });

      return NextResponse.json(
        {
          success: true,
          data: trade
        },
        { status: 200 }
      );
    }

    const userIdResult = getRequestUserId(request.headers);

    if (!userIdResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: userIdResult.error.issues[0]?.message ?? "Missing user context."
          }
        },
        { status: 401 }
      );
    }

    const { tradeId } = await context.params;
    const tradeIdResult = parseTradeId(tradeId);

    if (!tradeIdResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: tradeIdResult.error.issues[0]?.message ?? "Invalid trade ID."
          }
        },
        { status: 400 }
      );
    }

    const result = await closeTradeForUser(userIdResult.data, tradeIdResult.data, payload);

    return NextResponse.json(
      {
        success: true,
        data: result.trade
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof CloseTradeValidationError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: error.message,
            details: error.details
          }
        },
        { status: 400 }
      );
    }

    if (error instanceof TradeToCloseNotFoundError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: error.message
          }
        },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === "Trade not found") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: error.message
          }
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Unexpected server error"
        }
      },
      { status: 500 }
    );
  }
}
