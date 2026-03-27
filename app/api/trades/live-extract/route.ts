import { NextRequest, NextResponse } from "next/server";
import { extractLiveTradeUpdates } from "@/lib/ai/geminiService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transcriptChunk, activeTrade } = body;

    if (!transcriptChunk) {
      return NextResponse.json({ action: "NONE" });
    }

    const result = await extractLiveTradeUpdates(transcriptChunk, activeTrade);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Live trade extraction failed:", error);
    return NextResponse.json({ action: "NONE" });
  }
}
