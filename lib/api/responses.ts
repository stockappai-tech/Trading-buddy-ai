import { NextResponse } from "next/server";

import { ApiError, ServerApiError } from "@/lib/api/errors";

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
};

export type ApiErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json<ApiSuccessResponse<T>>(
    {
      success: true,
      data
    },
    { status }
  );
}

export function errorResponse(error: ApiError) {
  return NextResponse.json<ApiErrorResponse>(
    {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      }
    },
    { status: error.status }
  );
}

export function fromUnknownError(error: unknown) {
  if (error instanceof ApiError) {
    return errorResponse(error);
  }

  const fallback = new ServerApiError(
    error instanceof Error ? error.message : "Unexpected server error"
  );

  return errorResponse(fallback);
}
