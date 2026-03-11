import { NextResponse } from "next/server";

import {
  generateDailySummary,
  GenerateDailySummaryValidationError
} from "@/lib/summaries/daily";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const result = await generateDailySummary(payload);

    return NextResponse.json(
      {
        success: true,
        data: result.summary,
        metrics: result.metrics
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof GenerateDailySummaryValidationError) {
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
