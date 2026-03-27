const emotionWords = [
  "calm",
  "focused",
  "confident",
  "nervous",
  "hesitant",
  "frustrated",
  "fearful",
  "greedy",
  "revenge-minded",
  "impulsive",
  "tired"
] as const;

const strategyWords = [
  "breakout",
  "breakdown",
  "opening range breakout",
  "reversal",
  "pullback",
  "trend continuation",
  "failed push",
  "orb"
] as const;

const reservedTickerWords = new Set([
  "long",
  "short",
  "entry",
  "at",
  "stop",
  "sl",
  "target",
  "tp",
  "feeling",
  "feel",
  "good",
  "great",
  "bad",
  "watching",
  "entering",
  "shares",
]);

export function normalizeInput(input: string) {
  return input.trim().replace(/\s+/g, " ");
}

export function lowerInput(input: string) {
  return normalizeInput(input).toLowerCase();
}

export function extractTicker(input: string) {
  const matches = input.match(/\b[A-Za-z]{1,5}\b/g);
  const ticker = matches?.find((match) => !reservedTickerWords.has(match.toLowerCase()));
  return ticker?.toUpperCase();
}

export function extractNumberAfterKeyword(input: string, keywords: string[]) {
  const pattern = new RegExp(
    `(?:${keywords.map(escapeRegex).join("|")})\\s+(\\d+(?:\\.\\d+)?)`,
    "i"
  );
  const match = input.match(pattern);
  return match ? Number(match[1]) : undefined;
}

export function extractEntryPrice(input: string) {
  const explicit = extractNumberAfterKeyword(input, ["entry", "at"]);
  if (explicit !== undefined) {
    return explicit;
  }

  const sideBasedMatch = input.match(/\b(?:long|short)\s+(\d+(?:\.\d+)?)/i);
  return sideBasedMatch ? Number(sideBasedMatch[1]) : undefined;
}

export function extractStopLoss(input: string) {
  return extractNumberAfterKeyword(input, ["stop", "stop loss", "sl"]);
}

export function extractTakeProfit(input: string) {
  return extractNumberAfterKeyword(input, ["target", "take profit", "tp"]);
}

export function extractShares(input: string) {
  const match = input.match(/(\d+(?:\.\d+)?)\s+shares?/i);
  return match ? Number(match[1]) : undefined;
}

export function extractSide(input: string) {
  if (/\blong\b/i.test(input)) return "long" as const;
  if (/\bshort\b/i.test(input)) return "short" as const;
  return undefined;
}

export function extractEmotion(input: string) {
  const found = emotionWords.find((emotion) =>
    new RegExp(`\\b${escapeRegex(emotion)}\\b`, "i").test(input)
  );
  return found;
}

export function inferEmotionStage(input: string) {
  if (/\b(feeling|feel|now|currently)\b/i.test(input)) return "during" as const;
  if (/\b(before|pre)\b/i.test(input)) return "pre" as const;
  if (/\bafter|post\b/i.test(input)) return "post" as const;
  return "during" as const;
}

export function extractStrategy(input: string) {
  const lowered = input.toLowerCase();
  return strategyWords.find((strategy) => lowered.includes(strategy));
}

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
