import { NextRequest, NextResponse } from "next/server";
import { processSessionTranscript } from "@/lib/ai/geminiService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transcript, globalOpenPositions } = body;

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json(
        { error: "transcript is required" },
        { status: 400 }
      );
    }

    const result = await processSessionTranscript(
      transcript,
      globalOpenPositions || {}
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Session processing failed:", error);
    return NextResponse.json(
      { error: "Failed to process session" },
      { status: 500 }
    );
  }
}
