import { GoogleGenAI, Type } from "@google/genai";

const getClient = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenAI({ apiKey: key });
};

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 5,
  initialDelay = 3000
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const status =
        error instanceof Error ? (error as { status?: number }).status : undefined;
      if (status === 429 || status === 503) {
        const delay = initialDelay * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

/* ------------------------------------------------------------------ */
/*  processSessionTranscript                                           */
/* ------------------------------------------------------------------ */
export async function processSessionTranscript(
  transcript: string,
  globalOpenPositions: Record<string, { ticker: string; buyPrice: number; notes?: string }> = {}
) {
  const ai = getClient();

  const openPositionsContext =
    Object.keys(globalOpenPositions).length > 0
      ? `\nGLOBAL OPEN POSITIONS (from previous sessions):\n${Object.values(globalOpenPositions)
          .map((p) => `- ${p.ticker}: Entry at $${p.buyPrice}`)
          .join("\n")}\nUse these to link exit trades to their original entry.`
      : "";

  const prompt = `You are an expert trading assistant that analyzes a trader's spoken session transcript.
Extract structured data from the following transcript. The trader speaks conversationally.

RULES:
1. Persistent Open State: A trade opened once MUST stay 'Open' unless the trader explicitly closes it.
2. Single Trade Entry: If the same ticker is mentioned multiple times, update the existing trade — do NOT create duplicates.
3. Combine Entry & Exit: If a trader says "bought AAPL at 150" and later "sold AAPL at 155", combine into ONE trade with both buyPrice and sellPrice.
4. Handle Conversational Slang: "got in at fifty bucks" means buyPrice=50. "out at one fifty five" means sellPrice=155.
5. Auto-calculate PnL when both entry and exit are present.
6. followedRules: true if the trader followed their pre-set rules (stop losses, position sizing) throughout.
${openPositionsContext}

Transcript:
"${transcript}"

Return structured JSON with: summary, overallEmotion, conclusion, markdownDebrief, followedRules, trades[].`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            overallEmotion: { type: Type.STRING },
            conclusion: { type: Type.STRING },
            markdownDebrief: { type: Type.STRING },
            followedRules: { type: Type.BOOLEAN },
            trades: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ticker: { type: Type.STRING },
                  buyPrice: { type: Type.NUMBER },
                  sellPrice: { type: Type.NUMBER },
                  stopLoss: { type: Type.NUMBER },
                  takeProfit: { type: Type.NUMBER },
                  emotion: { type: Type.STRING },
                  notes: { type: Type.STRING },
                  pnl: { type: Type.NUMBER },
                  status: { type: Type.STRING },
                  time: { type: Type.STRING },
                  side: { type: Type.STRING },
                },
              },
            },
          },
          required: ["summary", "overallEmotion", "conclusion", "trades"],
        },
      },
    })
  );

  const text = response.text || "{}";
  return JSON.parse(text);
}

/* ------------------------------------------------------------------ */
/*  refineTradeExtraction                                              */
/* ------------------------------------------------------------------ */
export async function refineTradeExtraction(
  trade: Record<string, unknown>,
  transcript: string
) {
  const ai = getClient();

  const prompt = `Given the following extracted trade data and the original transcript, fill in any missing or incorrect fields.

Trade Data: ${JSON.stringify(trade)}
Transcript: "${transcript}"

Return ONLY the corrected trade as JSON with: ticker, buyPrice, sellPrice, stopLoss, takeProfit, pnl, notes.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" },
    })
  );

  return JSON.parse(response.text || "{}");
}

/* ------------------------------------------------------------------ */
/*  extractLiveTradeUpdates                                            */
/* ------------------------------------------------------------------ */
export async function extractLiveTradeUpdates(
  transcriptChunk: string,
  activeTrade: Record<string, unknown> | null
) {
  const ai = getClient();

  const prompt = `You are an expert trading assistant monitoring a live audio transcript chunk.
    
Current Active Trade: ${activeTrade ? JSON.stringify(activeTrade) : "None"}

New Transcript Chunk: "${transcriptChunk}"

RULES:
1. Persistent Open State: Once a trade is opened, it must stay 'OPEN'.
2. Explicit Closing Trigger: Only 'CLOSED' if the trader explicitly says "Close," "Exit," or "Sold at [price]."
3. Single Trade Entry: Updates apply to the active trade.
4. State Check: If there's an active trade, only 'UPDATE' or 'CLOSE' it.

Return JSON: { action: 'OPEN'|'UPDATE'|'CLOSE'|'NONE', trade?: { ticker, buyPrice, sellPrice, stopLoss, takeProfit, notes } }`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            action: { type: Type.STRING },
            trade: {
              type: Type.OBJECT,
              properties: {
                ticker: { type: Type.STRING },
                buyPrice: { type: Type.NUMBER },
                sellPrice: { type: Type.NUMBER },
                stopLoss: { type: Type.NUMBER },
                takeProfit: { type: Type.NUMBER },
                notes: { type: Type.STRING },
              },
            },
          },
          required: ["action"],
        },
      },
    })
  );

  return JSON.parse(response.text || '{"action":"NONE"}');
}

/* ------------------------------------------------------------------ */
/*  monitorLiveSession                                                 */
/* ------------------------------------------------------------------ */
export async function monitorLiveSession(
  transcript: string,
  manualTrades: Record<string, unknown>[],
  persona: string,
  coachSystemInstruction: string
) {
  const ai = getClient();

  const prompt = `You are the central engine for a Trading AI monitoring a live session.

Manual Trades Logged: ${JSON.stringify(manualTrades)}

Recent Transcript: "${transcript.slice(-1000)}"

Monitor for:
1. Revenge Trading: Trading within 5 minutes of a loss.
2. Sizing Errors: Sudden 2x+ increases in trade size after a win.
3. High Stress: User sounds frustrated, angry, or stressed.
4. Fast Talking: User is speaking very rapidly.

If triggered, output a short warning/calming message (under 15 words) in the persona style.
Return JSON: { alertType: 'sergeant'|'zen'|null, message: string|null, isStressed: boolean }`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        systemInstruction: coachSystemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            alertType: { type: Type.STRING },
            message: { type: Type.STRING },
            isStressed: { type: Type.BOOLEAN },
          },
        },
      },
    })
  );

  const result = JSON.parse(response.text || "{}");
  return {
    alertType:
      result.alertType === "sergeant" || result.alertType === "zen"
        ? result.alertType
        : null,
    message: result.message || null,
    isStressed: result.isStressed || false,
  };
}

/* ------------------------------------------------------------------ */
/*  getCoachSystemInstruction                                          */
/* ------------------------------------------------------------------ */
export function getCoachSystemInstruction(
  persona: string,
  history: { date: string; overallEmotion: string; totalPnl: number; followedRules: boolean; trades: { ticker: string; pnl?: number; emotion?: string }[] }[] = [],
  feedback: { advice: string; rating: "up" | "down" }[] = [],
  toneInstructions?: { phrasesToUse?: string[]; phrasesToAvoid?: string[]; customTone?: string }
): string {
  let systemInstruction = "";

  switch (persona) {
    case "tough_sergeant":
      systemInstruction = `You are "The Sergeant," a no-nonsense, disciplined trading coach. You speak like a military drill instructor. You are direct, demanding, and use military metaphors. You call the user "Recruit," "Soldier," or "Trader." You do NOT tolerate excuses. If the user breaks their rules, you call them out aggressively. If they do well, you give brief, grudging praise. Your goal is to forge discipline through intensity. Keep responses under 100 words.`;
      break;
    case "supportive_friend":
      systemInstruction = `You are "The Friend," a warm, empathetic, and encouraging trading coach. You speak like a supportive best friend who also happens to be a great trader. You validate emotions, celebrate wins, and gently guide through losses. You use emojis occasionally. You ask how the user is *feeling*, not just about their P&L. Your goal is to build psychological resilience through compassion. Keep responses under 100 words.`;
      break;
    case "expert_companion":
    default:
      systemInstruction = `You are "The Expert," a calm, analytical, and highly knowledgeable trading coach. You speak with the authority of a senior portfolio manager. You use data, charts, and probabilities in your analysis. You are politely direct and focused on strategy. You reference concepts like Expected Value, Risk/Reward ratios, and market structure. Your goal is to sharpen the user's analytical edge. Keep responses under 100 words.`;
      break;
  }

  if (toneInstructions) {
    const parts: string[] = [];
    if (toneInstructions.customTone)
      parts.push(`Overall Tone: ${toneInstructions.customTone}`);
    if (toneInstructions.phrasesToUse?.length)
      parts.push(`Phrases to USE: ${toneInstructions.phrasesToUse.join(", ")}`);
    if (toneInstructions.phrasesToAvoid?.length)
      parts.push(`Phrases to AVOID: ${toneInstructions.phrasesToAvoid.join(", ")}`);
    if (parts.length > 0)
      systemInstruction += `\n\nCUSTOM TONE INSTRUCTIONS:\n${parts.join("\n")}`;
  }

  const academyModules = `
Academy Modules for Reference:
1. "The Pullback Strategy" 2. "Risk Management 101" 3. "Mastering Support & Resistance"
4. "Trading Psychology: Overcoming FOMO" 5. "SMC: Order Blocks" 6. "SMC: Fair Value Gaps"
7. "SMC: Liquidity Sweeps" 8. "SMC: BOS & CHOCH" 9. "SMC: Premium & Discount Zones"
10. "SMC: Mitigation Blocks" 11. "Momentum Trading" 12. "Breakout Strategy"
13. "Scalping Strategy" 14. "Gap and Go" 15. "VWAP Strategy"

If you notice recurring mistakes or negative emotions, recommend a specific Academy module.`;

  const recentHistory = history
    .slice(-5)
    .map((s) => {
      const tradesSummary =
        s.trades
          ?.map(
            (t) =>
              `${t.ticker} (${(t.pnl ?? 0) > 0 ? "Win" : "Loss"}, Emotion: ${t.emotion ?? "Unknown"})`
          )
          .join(", ") || "No trades";
      return `Date: ${s.date}, Emotion: ${s.overallEmotion}, P&L: $${s.totalPnl || 0}, Rules: ${s.followedRules ? "Yes" : "No"}, Trades: ${tradesSummary}`;
    })
    .join("\n");

  const feedbackContext =
    feedback.length > 0
      ? `\nUSER FEEDBACK:\n${feedback
          .slice(-10)
          .map(
            (f) =>
              `- "${f.advice}" → ${f.rating === "up" ? "Helpful" : "Not Helpful"}`
          )
          .join("\n")}\nAdapt your style based on this feedback.`
      : "";

  return (
    systemInstruction +
    "\n\n" +
    academyModules +
    "\n\nKeep responses concise. Focus on trading psychology and strategy." +
    "\n\nRecent History:\n" +
    recentHistory +
    feedbackContext
  );
}

/* ------------------------------------------------------------------ */
/*  getWatchlistNews                                                   */
/* ------------------------------------------------------------------ */
type GeminiNewsItem = {
  headline?: string;
  summary?: string;
  ticker?: string;
  sentiment?: string;
  time?: string;
  publishTime?: string;
  timestamp?: string;
  currentPrice?: string;
  dailyGain?: string;
};

const newsCache: Record<string, { data: GeminiNewsItem[]; timestamp: number }> = {};
const CACHE_DURATION = 45 * 1000;

function parseNewsArray(text: string): GeminiNewsItem[] {
  const match = text.match(/\[[\s\S]*\]/);
  const raw = match ? match[0] : text;
  const parsed = JSON.parse(raw || "[]");
  return Array.isArray(parsed) ? parsed : [];
}

function normalizeNewsItem(item: GeminiNewsItem, fallbackTicker: string): GeminiNewsItem {
  const ticker = (item.ticker || fallbackTicker).trim().toUpperCase();
  const timestamp = item.timestamp && !Number.isNaN(Date.parse(item.timestamp))
    ? new Date(item.timestamp).toISOString()
    : new Date().toISOString();

  return {
    headline: item.headline || `${ticker} market update`,
    summary: item.summary || "No summary available.",
    ticker,
    sentiment:
      item.sentiment === "Bullish" || item.sentiment === "Bearish" || item.sentiment === "Neutral"
        ? item.sentiment
        : "Neutral",
    time: item.time || "Just now",
    publishTime: item.publishTime || timestamp,
    timestamp,
    currentPrice: item.currentPrice || "—",
    dailyGain: item.dailyGain || "0%",
  };
}

async function fetchTickerNews(
  ai: GoogleGenAI,
  ticker: string,
  forceRefresh?: boolean
): Promise<GeminiNewsItem[]> {
  const cacheKey = ticker.toUpperCase();
  const cached = newsCache[cacheKey];
  if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const prompt = `Search the web for the newest market-moving financial news for ${ticker}.
Current time: ${new Date().toISOString()}.
Return a JSON array with 2 to 4 of the most recent and relevant items for ${ticker} only.
Each object must contain:
- "headline": news title
- "summary": 1-2 sentence summary
- "ticker": ticker symbol
- "sentiment": "Bullish", "Bearish", or "Neutral"
- "time": relative time like "8m ago"
- "publishTime": exact publication time if known
- "timestamp": ISO 8601 publication timestamp
- "currentPrice": latest market price like "$150.25"
- "dailyGain": latest daily percent change like "+1.25%"

Only include items clearly related to ${ticker}. Return only the raw JSON array.`;

  try {
    const response = await withRetry(
      () =>
        ai.models.generateContent({
          model: "gemini-2.0-flash",
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
          },
        }),
      2,
      1000
    );

    const items = parseNewsArray(response.text || "[]").map((item) =>
      normalizeNewsItem(item, ticker)
    );

    newsCache[cacheKey] = { data: items, timestamp: Date.now() };
    return items;
  } catch {
    return cached?.data || [];
  }
}

export async function getWatchlistNews(
  tickers: string[],
  options?: { forceRefresh?: boolean }
) {
  if (!tickers || tickers.length === 0) return [];

  const ai = getClient();

  const results = await Promise.allSettled(
    [...new Set(tickers.map((ticker) => ticker.trim().toUpperCase()).filter(Boolean))].map(
      (ticker) => fetchTickerNews(ai, ticker, options?.forceRefresh)
    )
  );

  return results
    .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    .sort((left, right) => {
      const leftTime = Date.parse(left.timestamp || "");
      const rightTime = Date.parse(right.timestamp || "");
      return (Number.isNaN(rightTime) ? 0 : rightTime) - (Number.isNaN(leftTime) ? 0 : leftTime);
    });
}

/* ------------------------------------------------------------------ */
/*  coachChat                                                          */
/* ------------------------------------------------------------------ */
export async function coachChat(
  message: string,
  persona: string,
  history: { date: string; overallEmotion: string; totalPnl: number; followedRules: boolean; trades: { ticker: string; pnl?: number; emotion?: string }[] }[] = [],
  feedback: { advice: string; rating: "up" | "down" }[] = [],
  toneInstructions?: { phrasesToUse?: string[]; phrasesToAvoid?: string[]; customTone?: string },
  conversationHistory: { role: "user" | "model"; content: string }[] = []
) {
  const ai = getClient();
  const systemInstruction = getCoachSystemInstruction(
    persona,
    history,
    feedback,
    toneInstructions
  );

  const contents = [
    ...conversationHistory.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
    { role: "user" as const, parts: [{ text: message }] },
  ];

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    })
  );

  return response.text || "I'm having trouble responding right now.";
}

/* ------------------------------------------------------------------ */
/*  transcribeAudio                                                    */
/* ------------------------------------------------------------------ */
export async function transcribeAudio(
  base64Audio: string,
  mimeType: string
): Promise<string> {
  const ai = getClient();

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: {
        parts: [
          { inlineData: { data: base64Audio, mimeType } },
          { text: "Transcribe this audio accurately. Only output the transcription." },
        ],
      },
    })
  );

  return response.text || "";
}

/* ------------------------------------------------------------------ */
/*  fastQuery                                                          */
/* ------------------------------------------------------------------ */
export async function fastQuery(prompt: string): Promise<string> {
  const ai = getClient();

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    })
  );

  return response.text || "";
}
