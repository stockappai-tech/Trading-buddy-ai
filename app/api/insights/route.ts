import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!userId) {
      return NextResponse.json({ error: 'userId required' }, { status: 400 });
    }

    const insights = await prisma.insight.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return NextResponse.json(insights);
  } catch (error) {
    console.error('Insights GET error:', error);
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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newInsights = await prisma.insight.createMany({
      data: conclusions.map((conclusion: string) => ({
        userId,
        date: today,
        conclusion,
        type: 'observation',
        sessionId: sessionId ?? null,
      })),
    });

    const created = await prisma.insight.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: conclusions.length,
    });

    return NextResponse.json({ success: true, insights: created });
  } catch (error) {
    console.error('Insights POST error:', error);
    return NextResponse.json({ error: 'Failed to save insights' }, { status: 500 });
  }
}