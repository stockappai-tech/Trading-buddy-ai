import { NextResponse } from 'next/server';

// In-memory store for sessions (replace with database later)
let sessions: Array<{
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD format
  transcript: string;
  extractedData: {
    trades?: Array<{
      ticker?: string;
      action?: string;
      price?: number;
      stopLoss?: number;
      takeProfit?: number;
    }>;
    emotions?: string[];
    notes?: string[];
  };
  summary: string;
  conclusions: string[];
  dailyGoals?: {
    maxTrades: number;
    profitTarget: number;
  };
  createdAt: string;
}> = [
  // Sample data
  {
    id: "session_2024_01_15_001",
    userId: "user_123",
    date: "2024-01-15",
    transcript: "Today I was watching NVDA closely. I entered a long position at 485 when it broke above resistance. Set stop at 480 and target at 495. Feeling confident about this trade. Also thinking about AMD but decided to wait.",
    extractedData: {
      trades: [{
        ticker: "NVDA",
        action: "long",
        price: 485,
        stopLoss: 480,
        takeProfit: 495
      }],
      emotions: ["confident"],
      notes: ["watching NVDA closely", "thinking about AMD but decided to wait"]
    },
    summary: "Focused session with one high-confidence trade in NVDA. Good risk management with proper stop and target levels.",
    conclusions: [
      "High confidence levels can be good, but ensure they're backed by solid analysis.",
      "Good practice of setting stop losses - this helps protect capital.",
      "Consider implementing stricter risk management when feeling nervous about a position."
    ],
    createdAt: "2024-01-15T16:30:00Z"
  },
  {
    id: "session_2024_01_14_001",
    userId: "user_123",
    date: "2024-01-14",
    transcript: "Started the day nervous about TSLA. Took a small short position at 205 with stop at 208 and target at 198. The trade went against me and hit my stop. Feeling frustrated now. Need to stick to my plan better.",
    extractedData: {
      trades: [{
        ticker: "TSLA",
        action: "short",
        price: 205,
        stopLoss: 208,
        takeProfit: 198
      }],
      emotions: ["nervous", "frustrated"],
      notes: ["need to stick to my plan better"]
    },
    summary: "Difficult session with a losing trade in TSLA. Emotional discipline was challenged but stop loss was respected.",
    conclusions: [
      "Consider implementing stricter risk management when feeling nervous about a position.",
      "Good practice of setting stop losses - this helps protect capital.",
      "Multiple trades discussed - consider focusing on quality over quantity."
    ],
    createdAt: "2024-01-14T17:15:00Z"
  }
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'user_123';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const sessionId = searchParams.get('sessionId');

    if (sessionId) {
      // Get specific session
      const session = sessions.find(s => s.id === sessionId && s.userId === userId);
      if (!session) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }
      return NextResponse.json(session);
    }

    // Get sessions for date range
    let userSessions = sessions.filter(s => s.userId === userId);

    if (startDate) {
      userSessions = userSessions.filter(s => s.date >= startDate);
    }

    if (endDate) {
      userSessions = userSessions.filter(s => s.date <= endDate);
    }

    // Group by date
    const sessionsByDate = userSessions.reduce((acc, session) => {
      if (!acc[session.date]) {
        acc[session.date] = [];
      }
      acc[session.date].push(session);
      return acc;
    }, {} as Record<string, typeof sessions>);

    // Convert to array format
    const result = Object.entries(sessionsByDate).map(([date, dateSessions]) => ({
      date,
      sessions: dateSessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, transcript, extractedData, summary, conclusions, dailyGoals } = body;

    if (!userId || !transcript) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const today = new Date().toISOString().split('T')[0];
    const sessionId = `session_${today}_${Date.now()}`;

    const newSession = {
      id: sessionId,
      userId,
      date: today,
      transcript,
      extractedData: extractedData || {},
      summary: summary || '',
      conclusions: conclusions || [],
      dailyGoals: dailyGoals || undefined,
      createdAt: new Date().toISOString()
    };

    sessions.push(newSession);

    return NextResponse.json({ success: true, session: newSession });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save session' }, { status: 500 });
  }
}