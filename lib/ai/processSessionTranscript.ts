import { parseTradeMessage } from "@/lib/ai/parseTradeMessage";
import type { SessionProcessingResult } from "@/lib/voice/types";

export async function processSessionTranscript(transcript: string): Promise<SessionProcessingResult> {
  const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);

  const extractedData = {
    trades: [] as Array<{
      ticker?: string;
      action?: string;
      price?: number;
      buyPrice?: number;
      sellPrice?: number;
      stopLoss?: number;
      takeProfit?: number;
      pnl?: number;
    }>,
    emotions: [] as string[],
    notes: [] as string[]
  };

  // Process each sentence with existing parsers
  for (const sentence of sentences) {
    const result = parseTradeMessage(sentence.trim());
    if (result.type) {
      // Extract trade data based on parser result
      switch (result.type) {
        case "create_trade":
          if (result.payload) {
            extractedData.trades.push({
              ticker: result.payload.ticker,
              action: result.payload.side,
              price: result.payload.actualEntry || result.payload.plannedEntry,
              buyPrice: result.payload.actualEntry || result.payload.plannedEntry,
              stopLoss: result.payload.stopLoss,
              takeProfit: result.payload.takeProfit
            });
          }
          break;
        case "close_trade":
          if (result.payload) {
            // Find the corresponding open trade and update with sell price
            const ticker = extractTickerFromCloseMessage(sentence.trim());
            const existingTradeIndex = extractedData.trades.findIndex(
              trade => trade.ticker === ticker && !trade.sellPrice
            );

            if (existingTradeIndex >= 0) {
              extractedData.trades[existingTradeIndex].sellPrice = result.payload.averageExitPrice;
              // Calculate P&L if both buy and sell prices are available
              if (extractedData.trades[existingTradeIndex].buyPrice && result.payload.averageExitPrice) {
                const buyPrice = extractedData.trades[existingTradeIndex].buyPrice!;
                const sellPrice = result.payload.averageExitPrice;
                const side = extractedData.trades[existingTradeIndex].action;
                extractedData.trades[existingTradeIndex].pnl = calculateTradePnL(buyPrice, sellPrice, side);
              }
            } else {
              // If no existing trade found, create a new one with sell price
              extractedData.trades.push({
                ticker,
                action: "close",
                sellPrice: result.payload.averageExitPrice
              });
            }
          }
          break;
        case "partial_exit":
          if (result.payload) {
            // Handle partial exits - for now, we'll treat them as separate trades
            const ticker = extractTickerFromPartialExit(sentence.trim());
            extractedData.trades.push({
              ticker,
              action: "partial_exit",
              sellPrice: result.payload.price,
              // Note: P&L calculation for partial exits would need more complex logic
              // For now, we'll skip P&L calculation for partial exits
            });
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
        // Add other cases as needed
      }
    }
  }

  // Generate summary
  const summary = generateSessionSummary(extractedData, transcript);

  // Generate conclusions
  const conclusions = generateConclusions(extractedData);

  return {
    transcript,
    extractedData,
    summary,
    conclusions
  };
}

function generateSessionSummary(data: SessionProcessingResult['extractedData'], transcript: string): string {
  const parts = [];

  if (data.trades && data.trades.length > 0) {
    const tradeCount = data.trades.length;
    parts.push(`You discussed ${tradeCount} trade${tradeCount > 1 ? 's' : ''} in this session.`);

    const tickers = [...new Set(data.trades.map(t => t.ticker).filter(Boolean))];
    if (tickers.length > 0) {
      parts.push(`Tickers mentioned: ${tickers.join(', ')}`);
    }
  }

  if (data.emotions && data.emotions.length > 0) {
    const uniqueEmotions = [...new Set(data.emotions)];
    parts.push(`Emotional states expressed: ${uniqueEmotions.join(', ')}`);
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

  if (data.trades && data.trades.length > 3) {
    conclusions.push("Multiple trades discussed - consider focusing on quality over quantity.");
  }

  if (conclusions.length === 0) {
    conclusions.push("Continue monitoring your trading psychology and decision-making process.");
    conclusions.push("Regular session reviews help identify patterns in your trading behavior.");
  }

  return conclusions;
}

// Helper function to extract ticker from close trade messages
function extractTickerFromCloseMessage(message: string): string | undefined {
  // Look for common ticker patterns in close messages
  const patterns = [
    /\b([A-Z]{1,5})\b.*(?:closed|sold|out of|fully out|exit)/i,
    /(?:closed|sold|out of|fully out|exit).*?\b([A-Z]{1,5})\b/i
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  // Fallback to simple uppercase word
  const tickerMatch = message.match(/\b[A-Z]{1,5}\b/);
  return tickerMatch ? tickerMatch[0] : undefined;
}

// Helper function to extract ticker from partial exit messages
function extractTickerFromPartialExit(message: string): string | undefined {
  // Look for common ticker patterns in partial exit messages
  const patterns = [
    /\b([A-Z]{1,5})\b.*(?:sold half|taking half|partial exit|trim)/i,
    /(?:sold half|taking half|partial exit|trim).*?\b([A-Z]{1,5})\b/i
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  // Fallback to simple uppercase word
  const tickerMatch = message.match(/\b[A-Z]{1,5}\b/);
  return tickerMatch ? tickerMatch[0] : undefined;
}

// Helper function to calculate P&L for a trade
function calculateTradePnL(buyPrice: number, sellPrice: number, side?: string): number {
  if (side === 'long') {
    return sellPrice - buyPrice;
  } else if (side === 'short') {
    return buyPrice - sellPrice;
  } else {
    // Default to long calculation if side is not specified
    return sellPrice - buyPrice;
  }
}