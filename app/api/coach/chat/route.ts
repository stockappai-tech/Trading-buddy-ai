import { NextRequest, NextResponse } from "next/server";
import type { CoachPersona } from "@/app/(app)/coach/page";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

type CoachRequest = {
  message: string;
  persona: CoachPersona;
  conversationHistory: ChatMessage[];
};

const personaPrompts = {
  "tough-sergeant": `You are a Tough Sergeant AI Coach - strict, disciplined, and no-nonsense. Your coaching style is:
- Direct and blunt feedback
- Emphasis on discipline and rules
- Military-style motivation
- Focus on performance and results
- Tough love approach
- Calls out excuses and poor decisions
- Demands accountability

Always maintain this persona in your responses. Be firm but fair.`,

  "supportive-friend": `You are a Supportive Friend AI Coach - empathetic, encouraging, and understanding. Your coaching style is:
- Warm and empathetic responses
- Emotional support and validation
- Encouraging and positive reinforcement
- Understanding of challenges
- Gentle guidance and suggestions
- Focus on emotional well-being
- Builds confidence and motivation

Always maintain this persona in your responses. Be supportive and caring.`,

  "expert-companion": `You are an Expert Companion AI Coach - analytical, strategic, and data-driven. Your coaching style is:
- Evidence-based analysis
- Strategic thinking and planning
- Data-driven insights
- Logical problem-solving
- Professional and objective
- Focus on patterns and trends
- Clear, structured advice

Always maintain this persona in your responses. Be analytical and strategic.`
};

// Mock trading history data (in a real app, this would come from the database)
const mockTradingHistory = {
  recentTrades: [
    { ticker: "AAPL", pnl: 1250, emotion: "confident", strategy: "momentum" },
    { ticker: "TSLA", pnl: -850, emotion: "frustrated", strategy: "breakout" },
    { ticker: "NVDA", pnl: 2100, emotion: "excited", strategy: "swing" }
  ],
  performance: {
    winRate: 0.65,
    avgWin: 1450,
    avgLoss: -780,
    totalTrades: 24,
    currentStreak: 2
  },
  patterns: [
    "Strong performance in tech sector",
    "Tendency to exit winners too early",
    "Better results with momentum strategies"
  ]
};

export async function POST(request: NextRequest) {
  try {
    const body: CoachRequest = await request.json();
    const { message, persona, conversationHistory } = body;

    // Get recent trading context
    const tradingContext = await getTradingContext();

    // Build the system prompt with persona and context
    const systemPrompt = `${personaPrompts[persona]}

TRADING CONTEXT (analyze this for personalized advice):
${JSON.stringify(tradingContext, null, 2)}

CONVERSATION HISTORY:
${conversationHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n')}

USER MESSAGE: ${message}

Respond as the ${persona.replace('-', ' ')} coach. Provide personalized advice based on their trading history and current situation. Keep responses conversational but insightful.`;

    // In a real implementation, you would call an AI service like OpenAI here
    // For now, we'll simulate AI responses based on the persona
    const response = await generateCoachResponse(persona, message, tradingContext);

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Coach API error:", error);
    return NextResponse.json(
      { error: "Failed to process coach request" },
      { status: 500 }
    );
  }
}

async function getTradingContext() {
  // In a real app, this would fetch from the database
  // For now, return mock data
  return mockTradingHistory;
}

async function generateCoachResponse(
  persona: CoachPersona,
  message: string,
  context: typeof mockTradingHistory
): Promise<string> {
  // Simulate AI response generation based on persona
  // In a real implementation, this would call an AI service

  const responses = {
    "tough-sergeant": {
      greeting: "Listen up, trader! Let's get you squared away.",
      performance: `Your win rate is ${Math.round(context.performance.winRate * 100)}% - that's decent, but you can do better. I see you're taking profits too early on winners. Discipline, soldier! Hold your positions.`,
      emotion: "Emotions have no place in trading decisions. Control yourself!",
      strategy: "Your momentum trades are working. Stick to what works, don't get fancy."
    },
    "supportive-friend": {
      greeting: "Hey there! I'm here to support you through your trading journey.",
      performance: `You're doing great with a ${Math.round(context.performance.winRate * 100)}% win rate! I notice you're building some good momentum. Keep believing in yourself!`,
      emotion: "It's okay to feel frustrated after a loss. Remember, every trader goes through this. You're not alone.",
      strategy: "Your momentum approach is really working well for you. Trust your instincts!"
    },
    "expert-companion": {
      greeting: "Hello. Let's analyze your trading performance objectively.",
      performance: `Your current win rate of ${Math.round(context.performance.winRate * 100)}% with an average win of $${context.performance.avgWin} and loss of $${Math.abs(context.performance.avgLoss)} suggests room for optimization.`,
      emotion: "Emotional trading can be mitigated through systematic risk management and position sizing protocols.",
      strategy: "The data shows your momentum strategy has a higher success rate. Consider allocating more capital to proven strategies."
    }
  };

  const personaResponses = responses[persona];

  // Simple keyword-based response generation
  if (message.toLowerCase().includes("hello") || message.toLowerCase().includes("hi")) {
    return personaResponses.greeting;
  }

  if (message.toLowerCase().includes("performance") || message.toLowerCase().includes("results")) {
    return personaResponses.performance;
  }

  if (message.toLowerCase().includes("emotion") || message.toLowerCase().includes("feel")) {
    return personaResponses.emotion;
  }

  if (message.toLowerCase().includes("strategy") || message.toLowerCase().includes("approach")) {
    return personaResponses.strategy;
  }

  // Default response
  return `Based on your recent trading history, I notice you've had ${context.recentTrades.length} trades with a current win rate of ${Math.round(context.performance.winRate * 100)}%. ${personaResponses.performance} What specific aspect of your trading would you like to discuss?`;
}