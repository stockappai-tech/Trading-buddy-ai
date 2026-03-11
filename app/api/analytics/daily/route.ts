import { NextResponse } from "next/server";

import { withDb } from "@/lib/server/db";

export async function GET() {
  try {
    const summaries = await withDb((db) =>
      db.dailySummary.findMany({
        orderBy: {
          summaryDate: "desc"
        },
        take: 14
      })
    );

    return NextResponse.json({ data: summaries });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected server error"
      },
      { status: 500 }
    );
  }
}
