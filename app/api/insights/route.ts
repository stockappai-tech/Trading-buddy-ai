import { NextResponse } from 'next/server';

// In-memory store for AI insights (replace with database later)
let insights: Array<{
  id: string;
  userId: string;
  date: string;
  conclusion: string;
  type: 'strength' | 'improvement' | 'pattern';
  sessionId?: string;
}> = [
  {
    id: "1",
    userId: "user_123",
    date: new Date().toISOString(),
    conclusion: "Consider implementing stricter risk management when feeling nervous about a position.",
    type: "improvement"
  },
  {
    id: "2",
    userId: "user_123",
    date: new Date(Date.now() - 86400000).toISOString(),
    conclusion: "Good practice of setting stop losses - this helps protect capital.",
    type: "strength"
  },
  {
    id: "3",
    userId: "user_123",
    date: new Date(Date.now() - 172800000).toISOString(),
    conclusion: "Multiple trades discussed - consider focusing on quality over quantity.",
    type: "pattern"
  },
  {
    id: "4",
    userId: "user_123",
    date: new Date(Date.now() - 259200000).toISOString(),
    conclusion: "High confidence levels can be good, but ensure they're backed by solid analysis.",
    type: "improvement"
  },
  {
    id: "5",
    userId: "user_123",
    date: new Date(Date.now() - 345600000).toISOString(),
    conclusion: "Consistent journaling helps identify emotional patterns in trading decisions.",
    type: "strength"
  }
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'user_123'; // Default for demo
    const limit = parseInt(searchParams.get('limit') || '10');

    const userInsights = insights
      .filter(insight => insight.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);

    return NextResponse.json(userInsights);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch insights' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, conclusions, sessionId } = body;

    if (!userId || !conclusions || !Array.isArray(conclusions)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newInsights = conclusions.map((conclusion: string, index: number) => ({
      id: `${Date.now()}-${index}`,
      userId,
      date: new Date().toISOString(),
      conclusion,
      type: 'improvement' as const, // Default type, could be enhanced with AI classification
      sessionId
    }));

    insights.push(...newInsights);

    return NextResponse.json({ success: true, insights: newInsights });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save insights' }, { status: 500 });
  }
}