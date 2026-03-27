import { NextRequest, NextResponse } from "next/server";
import { monitorLiveSession } from "@/lib/ai/geminiService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transcript, manualTrades, persona, coachSystemInstruction } = body;

    if (!transcript) {
      return NextResponse.json({ alertType: null, message: null, isStressed: false });
    }

    const result = await monitorLiveSession(
      transcript,
      manualTrades || [],
      persona || "expert_companion",
      coachSystemInstruction || ""
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Session monitoring failed:", error);
    return NextResponse.json({ alertType: null, message: null, isStressed: false });
  }
}
