import { NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/server/trades/create-trade";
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
  try {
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

    const payload = await request.json();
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
