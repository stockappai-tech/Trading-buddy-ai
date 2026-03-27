import { parseTradeMessage } from "@/lib/ai/parseTradeMessage";
import type { SessionProcessingResult } from "@/lib/voice/types";

// Enhanced extraction patterns for robust NLP-based trade detail extraction
const EXTRACTION_PATTERNS = {
  stopLoss: /(?:stop|stop\s+loss|stop\s+out|sl|protective\s+stop)[\s:]*\$?(\d+\.?\d*)/gi,
  takeProfit: /(?:target|take\s+profit|tp|profit\s+target)[\s:]*\$?(\d+\.?\d*)/gi,
};

interface ExtractedTrade {
  ticker?: string;
  action?: string;
  price?: number;
  buyPrice?: number;
  sellPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  pnl?: number;
  confidence?: number;
}

interface ExtractionContext {
  sentence: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  keywords: string[];
}

// ============================================================================
// HELPER FUNCTIONS - Numeric Processing
// ============================================================================

/**
 * Convert spelled-out numbers to digits (e.g., "one fifty" -> 150, "twenty five" -> 25)
 */
function convertSpelledNumbers(text: string): string {
  const ones: Record<string, string> = {
    'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
    'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13',
    'fourteen': '14', 'fifteen': '15', 'sixteen': '16', 'seventeen': '17',
    'eighteen': '18', 'nineteen': '19'
  };
  
  const tens: Record<string, string> = {
    'twenty': '20', 'thirty': '30', 'forty': '40', 'fifty': '50',
    'sixty': '60', 'seventy': '70', 'eighty': '80', 'ninety': '90'
  };

  let result = text;

  // Handle patterns like "one fifty" -> "150"
  result = result.replace(/\b(one|two|three|four|five|six|seven|eight|nine)\s+(?:fifty|hundred|thousand)\b/gi, (match, digit) => {
    const key = digit.toLowerCase();
    const d = ones[key] ?? digit;
    if (match.toLowerCase().includes('fifty')) return d + '50';
    if (match.toLowerCase().includes('hundred')) return d + '00';
    return match;
  });

  // Handle patterns like "twenty five" -> "25"
  result = result.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+(zero|one|two|three|four|five|six|seven|eight|nine)\b/gi, (match, ten, one) => {
    const tenKey = ten.toLowerCase();
    const oneKey = one.toLowerCase();
    return (tens[tenKey] ?? ten) + (ones[oneKey] ?? one);
  });

  // Handle isolated tens
  result = result.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/gi, (match) => {
    const key = match.toLowerCase();
    return tens[key] ?? match;
  });

  // Handle isolated ones
  result = result.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/gi, (match) => {
    const key = match.toLowerCase();
    return ones[key] ?? match;
  });

  return result;
}

/**
 * Correct common OCR/speech recognition errors
 */
function correctOCRErrors(text: string): string {
  let corrected = text;

  // Only apply single character OCR corrections to isolated characters near numbers
  corrected = corrected.replace(/(?:^|\s)([Ol])(?=[\d\s])/g, '0');  // O or l before numbers -> 0
  corrected = corrected.replace(/(?:[\d\s])([Ol])(?:\s|$)/g, '0');  // O or l after numbers -> 0

  return corrected;
}

/**
 * Parse prices from various formats including spelled out, ranges, and fractions
 */
function parseNumericValue(valueStr: string): number | null {
  if (!valueStr) return null;

  // Clean up the string
  let cleaned = valueStr.toLowerCase().trim();
  cleaned = correctOCRErrors(cleaned);
  cleaned = convertSpelledNumbers(cleaned);

  // Remove common currency/text markers
  cleaned = cleaned.replace(/[$€£¥₹]/g, '').replace(/\b(?:dollars?|cents?|bucks?|points?)\b/g, '').trim();

  // Handle fractional prices (e.g., "150 and a quarter" -> 150.25)
  const fractionMatch = cleaned.match(/(\d+\.?\d*)\s+and\s+(?:a\s+)?(?:quarter|half|third|eighth)/i);
  if (fractionMatch) {
    const base = parseFloat(fractionMatch[1]);
    if (cleaned.includes('quarter')) return base + 0.25;
    if (cleaned.includes('half')) return base + 0.5;
    if (cleaned.includes('third')) return base + 0.333;
    if (cleaned.includes('eighth')) return base + 0.125;
  }

  // Handle price ranges (take the average)
  const rangeMatch = cleaned.match(/(\d+\.?\d*)\s*-\s*(\d+\.?\d*)/);
  if (rangeMatch) {
    const price1 = parseFloat(rangeMatch[1]);
    const price2 = parseFloat(rangeMatch[2]);
    return (price1 + price2) / 2;
  }

  // Handle trailing 's' for decades (e.g., "150s" -> 150)
  cleaned = cleaned.replace(/(\d+)s\b/g, '$1');

  // Parse the main number
  const numberMatch = cleaned.match(/\d+\.?\d*/);
  if (numberMatch) {
    const price = parseFloat(numberMatch[0]);
    return !isNaN(price) && price > 0 ? price : null;
  }

  return null;
}

/**
 * Check if a word is a common English word that shouldn't be treated as a ticker
 */
function isCommonWord(word: string): boolean {
  const commonWords = [
    'AND', 'FOR', 'THE', 'WAS', 'ARE', 'BUT', 'OUR', 'OUT', 'CAN', 'NOT', 'ALL', 'HAD', 'HER', 'HIS', 'HOW',
    'ITS', 'NEW', 'NOW', 'OLD', 'ONE', 'OWN', 'SAY', 'SHE', 'TOO', 'USE', 'TWO', 'WAY', 'WHO', 'WHY', 'YES',
    'DID', 'DAY', 'GET', 'GOT', 'LET', 'PUT', 'SAT', 'SET', 'BUY', 'SELL', 'CALL', 'PUT', 'BULL', 'BEAR'
  ];
  return commonWords.includes(word.toUpperCase());
}

// ============================================================================
// HELPER FUNCTIONS - Extraction
// ============================================================================

/**
 * Extract ticker with enhanced disambiguation when multiple candidates found
 */
function extractTickerRobust(sentence: string): string | undefined {
  // Priority patterns: highest priority keywords near ticker
  const priorityPatterns = [
    /\b(?:long|short|buy|bought|selling?|sold|entered?|exited?|closed?|covered?|going)\s+([A-Z]{1,5})\b/i,
    /\b([A-Z]{1,5})\b\s+(?:long|short|buy|bought|entry|exit|at\s+\$|stop|target|position)/i,
    /\b(?:in\s+)?([A-Z]{1,5})\b\s+(?:position|trade|opening|closing)/i,
    /\b(?:watching|trading|tracking|monitoring)\s+([A-Z]{1,5})\b/i,
  ];

  // Check priority patterns first
  for (const pattern of priorityPatterns) {
    const match = sentence.match(pattern);
    if (match && match[1]) {
      const ticker = match[1].toUpperCase().trim();
      if (/^[A-Z]{1,5}$/.test(ticker) && !isCommonWord(ticker)) {
        return ticker;
      }
    }
  }

  // Find all potential tickers in sentence
  const allMatches = sentence.matchAll(/\b([A-Z]{1,5})\b/gi);
  const candidates: string[] = [];

  for (const match of allMatches) {
    const ticker = match[1].toUpperCase();
    if (/^[A-Z]{1,5}$/.test(ticker) && !isCommonWord(ticker)) {
      candidates.push(ticker);
    }
  }

  // Remove duplicates but keep order
  const uniqueCandidates = [...new Set(candidates)];

  // If multiple candidates, pick the one closest to a trading keyword
  if (uniqueCandidates.length > 1) {
    let bestTicker = uniqueCandidates[0];
    let bestDistance = Infinity;

    const tradingKeywords = ['buy', 'long', 'short', 'sell', 'sold', 'entry', 'exit', 'stop', 'target', 'at', 'price', 'entered', 'closed'];
    
    for (const ticker of uniqueCandidates) {
      const tickerIndex = sentence.toUpperCase().indexOf(ticker);
      for (const keyword of tradingKeywords) {
        const keywordIndex = sentence.toLowerCase().indexOf(keyword);
        if (keywordIndex !== -1 && tickerIndex !== -1) {
          const distance = Math.abs(tickerIndex - keywordIndex);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestTicker = ticker;
          }
        }
      }
    }

    return bestTicker;
  }

  return uniqueCandidates[0];
}

/**
 * Extract price using enhanced context-aware keyword matching with OCR correction
 */
function extractPriceRobust(
  sentence: string,
  keywords: string[]
): number | null {
  // Build regex pattern for keywords followed by price
  const keywordPattern = keywords.join('|');
  
  const pricePatterns = [
    // Keyword directly followed by price: "bought at 150.25"
    new RegExp(`(?:${keywordPattern})\\s+(?:at\\s+)?\\$?\\s*([\\d.]+|[a-zA-Z\\s]+)`, 'i'),
    // Price followed by keyword: "$150.25 entry"
    new RegExp(`\\$?\\s*([\\d.]+|[a-zA-Z\\s]+)\\s+(?:${keywordPattern})`, 'i'),
    // Price with colon separator: "buy: 150.25"
    new RegExp(`(?:${keywordPattern})[:\\s]+\\$?\\s*([\\d.]+|[a-zA-Z\\s]+)`, 'i'),
  ];

  for (const pattern of pricePatterns) {
    const match = sentence.match(pattern);
    if (match && match[1]) {
      const valueStr = match[1].trim();
      const price = parseNumericValue(valueStr);
      if (price !== null) {
        return price;
      }
    }
  }

  return null;
}

/**
 * Extract price associated with specific keyword patterns (stop loss, take profit, etc.)
 */
function extractPriceWithKeyword(
  sentence: string,
  pattern: RegExp
): number | null {
  const match = sentence.match(pattern);
  if (match && match[1]) {
    const valueStr = match[1].trim();
    const price = parseNumericValue(valueStr);
    return price !== null ? price : null;
  }
  return null;
}

/**
 * Determine trade action (long/short/close) from sentence context
 */
function determineTradeAction(sentence: string): string | undefined {
  if (/\b(?:short|shorted|went\s+short|shorting)\b/i.test(sentence)) {
    return 'short';
  }
  if (/\b(?:long|bought|going\s+long|entered\s+long|allocating\s+to)\b/i.test(sentence)) {
    return 'long';
  }
  if (/\b(?:closed?|sold|exited?|covered|taking\s+profit|hit\s+target)\b/i.test(sentence)) {
    return 'close';
  }
  if (/\b(?:selling\s+short|going\s+short)\b/i.test(sentence)) {
    return 'short';
  }
  return undefined;
}

/**
 * Infer trade action from sentiment and keywords when not explicitly stated
 */
function inferTradeAction(context: ExtractionContext): string | undefined {
  // If we see entry-related keywords, it's likely a long trade
  if (context.keywords.includes('entry') && !context.keywords.includes('exit')) {
    return 'long';
  }
  // If we see exit keywords, it's likely a close
  if (context.keywords.includes('exit')) {
    return 'close';
  }
  // Default to long for positive sentiment with prices
  if (context.sentiment === 'positive') {
    return 'long';
  }
  return undefined;
}

/**
 * Analyze sentiment of sentence (positive/negative/neutral)
 */
function analyzeSentiment(sentence: string): 'positive' | 'negative' | 'neutral' {
  const positive = /\b(?:great|excellent|profit|winning|up|higher|strong|bullish|confidence)\b/i;
  const negative = /\b(?:loss|losing|down|lower|bearish|fear|worried|stopped out)\b/i;

  if (positive.test(sentence)) return 'positive';
  if (negative.test(sentence)) return 'negative';
  return 'neutral';
}

/**
 * Extract keywords from sentence for context analysis
 */
function extractKeywords(sentence: string): string[] {
  const keywords: string[] = [];
  
  const patterns: Record<string, RegExp> = {
    entry: /\b(?:enter|long|buy|going\s+long|accumulating)\b/i,
    exit: /\b(?:exit|cover|close|sold|taking\s+profit|hit\s+target)\b/i,
    stop: /\b(?:stop|stoploss|sl|protective)\b/i,
    target: /\b(?:target|tp|take\s+profit)\b/i,
  };

  for (const [key, pattern] of Object.entries(patterns)) {
    if (pattern.test(sentence)) {
      keywords.push(key);
    }
  }

  return keywords;
}

/**
 * Calculate P&L based on buy/sell prices and action
 */
function calculateTradePnL(buyPrice: number, sellPrice: number, side?: string): number {
  if (side === 'long') {
    return sellPrice - buyPrice;
  } else if (side === 'short') {
    return buyPrice - sellPrice;
  } else {
    return sellPrice - buyPrice;
  }
}

// ============================================================================
// EXTRACTION LOGIC
// ============================================================================

/**
 * Advanced NLP extraction using pattern matching and context analysis
 */
function performAdvancedNLPExtraction(context: ExtractionContext): ExtractedTrade | null {
  const sentence = context.sentence.toLowerCase();
  
  // Extract ticker using robust pattern matching
  const ticker = extractTickerRobust(context.sentence);
  if (!ticker) return null;

  const trade: ExtractedTrade = {
    ticker,
    confidence: 0.5
  };

  // Determine trade action (long/short/close)
  let action = determineTradeAction(sentence);
  if (action) {
    trade.action = action;
    trade.confidence = (trade.confidence || 0) + 0.15;
  } else {
    // If no explicit action, infer from context
    action = inferTradeAction(context);
    if (action) {
      trade.action = action;
      trade.confidence = (trade.confidence || 0) + 0.08;
    }
  }

  // Extract entry price (buy price)
  const buyPrice = extractPriceRobust(sentence, ['buy', 'enter', 'long', 'short', 'at', 'entry', 'opening']);
  if (buyPrice !== null) {
    trade.buyPrice = buyPrice;
    trade.price = buyPrice;
    trade.confidence = (trade.confidence || 0) + 0.2;
  }

  // Extract exit price (sell price)
  const sellPrice = extractPriceRobust(sentence, ['sell', 'sold', 'closed', 'exit', 'covered', 'out', 'closing', 'exited']);
  if (sellPrice !== null) {
    trade.sellPrice = sellPrice;
    trade.confidence = (trade.confidence || 0) + 0.2;
  }

  // Extract stop loss
  const stopLoss = extractPriceWithKeyword(sentence, EXTRACTION_PATTERNS.stopLoss);
  if (stopLoss !== null) {
    trade.stopLoss = stopLoss;
    trade.confidence = (trade.confidence || 0) + 0.15;
  }

  // Extract take profit
  const takeProfit = extractPriceWithKeyword(sentence, EXTRACTION_PATTERNS.takeProfit);
  if (takeProfit !== null) {
    trade.takeProfit = takeProfit;
    trade.confidence = (trade.confidence || 0) + 0.15;
  }

  // Calculate P&L if available - even if action isn't explicitly stated
  if (trade.buyPrice && trade.sellPrice) {
    // If action is not explicitly set, default to long (most common)
    const pnlAction = trade.action || 'long';
    trade.pnl = calculateTradePnL(trade.buyPrice, trade.sellPrice, pnlAction);
    trade.confidence = (trade.confidence || 0) + 0.1;
  } else if (trade.buyPrice && !trade.sellPrice && !context.keywords.includes('exit')) {
    // Mark as still open if we only have buy price and no exit keywords
    if (!trade.action) {
      trade.action = 'long';
    }
  }

  // Cap confidence at 1.0
  trade.confidence = Math.min(trade.confidence || 0, 1.0);

  // Only return trades with reasonable confidence (>0.4)
  return trade.confidence > 0.4 ? trade : null;
}

/**
 * Extract emotions from sentence
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractEmotionsFromSentence(context: ExtractionContext, extractedData: any): void {
  const emotionPatterns: Record<string, RegExp> = {
    confident: /\b(?:confident|feeling\s+good|strong|certain|conviction)\b/i,
    nervous: /\b(?:nervous|scared|uncertain|worried|anxious)\b/i,
    excited: /\b(?:excited|thrilled|pumped|bullish)\b/i,
    frustrated: /\b(?:frustrated|angry|upset|disappointed)\b/i,
  };

  for (const [emotion, pattern] of Object.entries(emotionPatterns)) {
    if (pattern.test(context.sentence)) {
      extractedData.emotions.push(emotion);
    }
  }
}

/**
 * Correlate open and close trades to match buy/sell pairs
 */
function correlateOpenAndCloseTrades(trades: ExtractedTrade[]): void {
  const tickerGroups = new Map<string, ExtractedTrade[]>();

  // Group trades by ticker
  for (const trade of trades) {
    if (trade.ticker) {
      if (!tickerGroups.has(trade.ticker)) {
        tickerGroups.set(trade.ticker, []);
      }
      tickerGroups.get(trade.ticker)!.push(trade);
    }
  }

  // Correlate opens with closes
  for (const [, tickerTrades] of tickerGroups) {
    const openTrades = tickerTrades.filter(t => t.buyPrice && !t.sellPrice);
    const closeTrades = tickerTrades.filter(t => t.sellPrice && t.action === 'close');

    // Match most recent open with oldest close
    for (let i = 0; i < closeTrades.length && i < openTrades.length; i++) {
      const openIndex = openTrades.length - 1 - i;
      const closeIndex = i;

      if (openIndex >= 0 && openTrades[openIndex].buyPrice && closeTrades[closeIndex].sellPrice) {
        openTrades[openIndex].sellPrice = closeTrades[closeIndex].sellPrice;
        openTrades[openIndex].pnl = calculateTradePnL(
          openTrades[openIndex].buyPrice,
          closeTrades[closeIndex].sellPrice!,
          openTrades[openIndex].action
        );
      }
    }
  }
}

/**
 * Handle parser result (existing logic)
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handleParserResult(result: any, extractedData: any, context: ExtractionContext): void {
  switch (result.type) {
    case "create_trade":
      if (result.payload) {
        extractedData.trades.push({
          ticker: result.payload.ticker,
          action: result.payload.side,
          price: result.payload.actualEntry || result.payload.plannedEntry,
          buyPrice: result.payload.actualEntry || result.payload.plannedEntry,
          stopLoss: result.payload.stopLoss,
          takeProfit: result.payload.takeProfit,
          confidence: 0.9
        });
      }
      break;
    case "close_trade":
      if (result.payload) {
        const ticker = extractTickerRobust(context.sentence);
        const existingTradeIndex = extractedData.trades.findIndex(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (trade: any) => trade.ticker === ticker && !trade.sellPrice
        );

        if (existingTradeIndex >= 0) {
          extractedData.trades[existingTradeIndex].sellPrice = result.payload.averageExitPrice;
          if (extractedData.trades[existingTradeIndex].buyPrice && result.payload.averageExitPrice) {
            const buyPrice = extractedData.trades[existingTradeIndex].buyPrice;
            const sellPrice = result.payload.averageExitPrice;
            const side = extractedData.trades[existingTradeIndex].action;
            extractedData.trades[existingTradeIndex].pnl = calculateTradePnL(buyPrice, sellPrice, side);
          }
        } else {
          extractedData.trades.push({
            ticker,
            action: "close",
            sellPrice: result.payload.averageExitPrice,
            confidence: 0.7
          });
        }
      }
      break;
    case "log_emotion":
      if (result.payload?.emotionLabel) {
        extractedData.emotions.push(result.payload.emotionLabel);
      }
      break;
    case "add_note":
      if (result.payload?.content) {
        extractedData.notes.push(result.payload.content);
      }
      break;
  }
}

function generateSessionSummary(data: SessionProcessingResult['extractedData'], _transcript: string): string {
  const parts = [];

  if (data.trades && data.trades.length > 0) {
    const tradeCount = data.trades.length;
    parts.push(`You discussed ${tradeCount} trade${tradeCount > 1 ? 's' : ''} in this session.`);

    // Filter trades with high confidence
    const highConfidenceTrades = data.trades.filter(t => (t.confidence || 0) > 0.6);
    const tickers = [...new Set(highConfidenceTrades.map(t => t.ticker).filter(Boolean))];
    if (tickers.length > 0) {
      parts.push(`Key tickers: ${tickers.join(', ')}`);
    }

    // Calculate session P&L
    const pnlSum = data.trades.reduce((sum, t) => sum + (t.pnl || 0), 0);
    if (pnlSum !== 0) {
      parts.push(`Session P&L: ${pnlSum > 0 ? '+' : ''}$${pnlSum.toFixed(2)}`);
    }
  }

  if (data.emotions && data.emotions.length > 0) {
    const uniqueEmotions = [...new Set(data.emotions)];
    parts.push(`Emotional states: ${uniqueEmotions.join(', ')}`);
  }

  if (parts.length === 0) {
    parts.push("This session focused on general trading discussion and market observations.");
  }

  return parts.join(' ');
}

function generateConclusions(data: SessionProcessingResult['extractedData']): string[] {
  const conclusions = [];

  if (data.emotions && data.emotions.includes('nervous')) {
    conclusions.push("Consider implementing stricter risk management when feeling nervous about a position.");
  }

  if (data.emotions && data.emotions.includes('confident')) {
    conclusions.push("High confidence levels can be good, but ensure they're backed by solid analysis, not just optimism.");
  }

  if (data.trades && data.trades.some(t => t.stopLoss)) {
    conclusions.push("Good practice of setting stop losses - this helps protect capital.");
  }

  if (data.trades && data.trades.some(t => t.takeProfit)) {
    conclusions.push("Excellent discipline with predefined take profit targets - this ensures structured exits.");
  }

  if (data.trades && data.trades.length > 3) {
    conclusions.push("Multiple trades discussed - consider focusing on quality over quantity.");
  }

  // P&L Analysis
  const totalPnL = data.trades?.reduce((sum, t) => sum + (t.pnl || 0), 0) || 0;
  if (totalPnL > 0) {
    conclusions.push(`Strong session with +$${totalPnL.toFixed(2)} net profit. Continue current approach.`);
  } else if (totalPnL < 0) {
    conclusions.push(`Session showed -$${Math.abs(totalPnL).toFixed(2)} net loss. Review risk management and setup quality.`);
  }

  if (conclusions.length === 0) {
    conclusions.push("Continue monitoring your trading psychology and decision-making process.");
    conclusions.push("Regular session reviews help identify patterns in your trading behavior.");
  }

  return conclusions;
}

// ============================================================================
// MAIN FUNCTION
// ============================================================================

/**
 * Enhanced processSessionTranscript with advanced NLP-based trade detail extraction
 * Robustly extracts ticker, buy price, sell price, stop loss, and take profit from transcripts
 */
export async function processSessionTranscript(transcript: string): Promise<SessionProcessingResult> {
  const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);

  const extractedData = {
    trades: [] as ExtractedTrade[],
    emotions: [] as string[],
    notes: [] as string[]
  };

  // Process each sentence with enhanced extraction
  for (const sentence of sentences) {
    const context: ExtractionContext = {
      sentence: sentence.trim(),
      sentiment: analyzeSentiment(sentence),
      keywords: extractKeywords(sentence)
    };

    // Try parser-based extraction first
    const parserResult = parseTradeMessage(context.sentence);
    
    if (parserResult.type) {
      handleParserResult(parserResult, extractedData, context);
    } else {
      // Fallback to advanced NLP extraction if parser didn't identify a trade
      const nlpTrade = performAdvancedNLPExtraction(context);
      if (nlpTrade && nlpTrade.ticker) {
        extractedData.trades.push(nlpTrade);
      }
    }

    // Always attempt to extract emotions and notes
    extractEmotionsFromSentence(context, extractedData);
  }

  // Post-process: correlate trades (match opens with closes)
  correlateOpenAndCloseTrades(extractedData.trades);

  // Generate summary and conclusions
  const summary = generateSessionSummary(extractedData, transcript);
  const conclusions = generateConclusions(extractedData);

  return {
    transcript,
    extractedData,
    summary,
    conclusions
  };
}
