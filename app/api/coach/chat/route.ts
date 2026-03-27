import { NextRequest, NextResponse } from "next/server";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type CoachRequest = {
  message: string;
  persona: string;
  conversationHistory: ChatMessage[];
  tradingHistory?: { date: string; overallEmotion: string; totalPnl: number; followedRules: boolean; trades: { ticker: string; pnl?: number; emotion?: string }[] }[];
  feedback?: { advice: string; rating: "up" | "down" }[];
  toneInstructions?: { phrasesToUse?: string[]; phrasesToAvoid?: string[]; customTone?: string };
};

// Map our persona IDs to Gemini service persona names
function mapPersona(persona: string): string {
  const map: Record<string, string> = {
    "tough-sergeant": "tough_sergeant",
    "supportive-friend": "supportive_friend",
    "expert-companion": "expert_companion",
  };
  return map[persona] || persona;
}

const fallbackResponses: Record<string, string[]> = {
  tough_sergeant: [
    "Listen up! I can't connect to my AI brain right now — **GEMINI_API_KEY** is not configured. Go set it in your `.env.local` file and I'll be ready to whip your trading into shape. No excuses!",
    "Soldier, my system needs a **GEMINI_API_KEY** in `.env.local` to operate at full capacity. Get that set up, restart the server, and report back!",
  ],
  supportive_friend: [
    "Hey! I'd love to chat, but I need a **GEMINI_API_KEY** configured in your `.env.local` file to work properly. Once you set that up and restart the dev server, I'll be right here for you! 💛",
    "I wish I could help right now! To get me fully working, add your **GEMINI_API_KEY** to `.env.local` and restart. I'll be ready to support you then!",
  ],
  expert_companion: [
    "To provide AI-powered coaching, I need a **GEMINI_API_KEY** configured in your `.env.local` file. You can get one free at [ai.google.dev](https://ai.google.dev). Restart the dev server after adding it.",
    "My analysis engine requires a **GEMINI_API_KEY** in `.env.local`. Once configured, I can offer data-driven trading insights and personalized coaching.",
  ],
};

function getFallbackResponse(persona: string): string {
  const responses = fallbackResponses[persona] || fallbackResponses.expert_companion;
  return responses[Math.floor(Math.random() * responses.length)];
}

export async function POST(request: NextRequest) {
  try {
    const body: CoachRequest = await request.json();
    const {
      message,
      persona,
      conversationHistory,
      tradingHistory,
      feedback,
      toneInstructions,
    } = body;

    const mappedPersona = mapPersona(persona);

    // Check if Gemini is available
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ response: getFallbackResponse(mappedPersona) });
    }

    // Dynamic import so the module doesn't throw at load time when key is missing
    const { coachChat } = await import("@/lib/ai/geminiService");

    // Map conversation history to Gemini format
    const geminiHistory = conversationHistory.map((msg) => ({
      role: (msg.role === "assistant" ? "model" : "user") as "user" | "model",
      content: msg.content,
    }));

    const response = await coachChat(
      message,
      mappedPersona,
      tradingHistory || [],
      feedback || [],
      toneInstructions,
      geminiHistory
    );

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Coach API error:", error);
    return NextResponse.json(
      { error: "Failed to process coach request" },
      { status: 500 }
    );
  }
}