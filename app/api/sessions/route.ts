import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  createFallbackSession,
  listFallbackSessions,
} from '@/lib/server/sessionFallbackStore';

type SessionRequestBody = {
  userId?: string;
  transcript?: string;
  extractedData?: {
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
  summary?: string;
  conclusions?: string[];
  dailyGoals?: {
    maxTrades: number;
    profitTarget: number;
  };
  markdownDebrief?: string;
  overallEmotion?: string;
  totalPnl?: number;
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const sessionId = searchParams.get('sessionId');

    if (!userId) {
      return NextResponse.json({ error: 'userId required' }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      const mockResult = await listFallbackSessions({ userId, startDate, endDate, sessionId });

      if (sessionId && !mockResult) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }

      return NextResponse.json(mockResult);
    }

    if (sessionId) {
      const session = await prisma.session.findFirst({
        where: { id: sessionId, userId },
      });
      if (!session) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }
      return NextResponse.json(session);
    }

    const where: Record<string, unknown> = { userId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) (where.date as Record<string, unknown>).gte = new Date(startDate);
      if (endDate) (where.date as Record<string, unknown>).lte = new Date(endDate);
    }

    const sessions = await prisma.session.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    // Group by date
    const sessionsByDate: Record<string, typeof sessions> = {};
    for (const session of sessions) {
      const dateKey = session.date.toISOString().split('T')[0];
      if (!sessionsByDate[dateKey]) sessionsByDate[dateKey] = [];
      sessionsByDate[dateKey].push(session);
    }

    const result = Object.entries(sessionsByDate).map(([date, dateSessions]) => ({
      date,
      sessions: dateSessions,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Sessions GET error:', error);

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const sessionId = searchParams.get('sessionId');

    if (userId) {
      const mockResult = await listFallbackSessions({ userId, startDate, endDate, sessionId });

      if (sessionId && !mockResult) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }

      return NextResponse.json(mockResult);
    }

    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: SessionRequestBody | null = null;

  try {
    body = (await request.json()) as SessionRequestBody;
    const {
      userId,
      transcript,
      extractedData,
      summary,
      conclusions,
      dailyGoals,
      markdownDebrief,
      overallEmotion,
      totalPnl,
    } = body;

    if (!userId || !transcript) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      const session = await createFallbackSession({
        userId,
        transcript,
        extractedData,
        summary,
        conclusions,
        dailyGoals,
        markdownDebrief,
        overallEmotion,
        totalPnl,
      });

      return NextResponse.json({ success: true, session });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const session = await prisma.session.create({
      data: {
        userId,
        date: today,
        transcript,
        extractedData: extractedData ?? undefined,
        summary: summary ?? '',
        conclusions: conclusions ?? [],
        dailyGoals: dailyGoals ?? undefined,
        markdownDebrief: markdownDebrief ?? undefined,
        overallEmotion: overallEmotion ?? undefined,
        totalPnl: totalPnl ?? undefined,
      },
    });

    return NextResponse.json({ success: true, session });
  } catch (error) {
    console.error('Sessions POST error:', error);

    try {
      if (!body?.userId || !body?.transcript) {
        throw new Error('Missing required fields');
      }

      const session = await createFallbackSession({
        userId: body.userId,
        transcript: body.transcript,
        extractedData: body.extractedData,
        summary: body.summary,
        conclusions: body.conclusions,
        dailyGoals: body.dailyGoals,
        markdownDebrief: body.markdownDebrief,
        overallEmotion: body.overallEmotion,
        totalPnl: body.totalPnl,
      });

      return NextResponse.json({ success: true, session });
    } catch {
      return NextResponse.json({ error: 'Failed to save session' }, { status: 500 });
    }
  }
}