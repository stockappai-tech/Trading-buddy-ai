import { UnauthorizedApiError, ValidationApiError } from "@/lib/api/errors";
import { fromUnknownError, successResponse } from "@/lib/api/responses";
import { withDb } from "@/lib/server/db";
import {
  CreateTradeValidationError,
  createTradeForUser,
  getRequestUserId
} from "@/lib/server/trades/create-trade";

export async function GET() {
  const trades = await withDb((db) =>
    db.trade.findMany({
      orderBy: {
        createdAt: "desc"
      },
      take: 25
    })
  );

  return successResponse(trades);
}

export async function POST(request: Request) {
  try {
    const userIdResult = getRequestUserId(request.headers);

    if (!userIdResult.success) {
      return fromUnknownError(
        new UnauthorizedApiError(
          userIdResult.error.issues[0]?.message ?? "Missing user context."
        )
      );
    }

    const payload = await request.json();
    const result = await createTradeForUser(userIdResult.data, payload);

    return successResponse(result.trade, 201);
  } catch (error) {
    if (error instanceof CreateTradeValidationError) {
      return fromUnknownError(new ValidationApiError(error.message, error.details));
    }

    return fromUnknownError(error);
  }
}
