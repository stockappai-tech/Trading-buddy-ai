import { NextResponse } from 'next/server';
import { VerificationService } from '@/lib/server/VerificationService';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tradeId, data, source } = body;

    // Basic Validation
    if (!tradeId || !data) {
      return NextResponse.json({ error: 'Missing required trade data' }, { status: 400 });
    }

    // Process the trade through our tamper-proof service
    const result = await VerificationService.processTradeUpdate(
      tradeId,
      data,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (source as any) || "USER"
    );

    return NextResponse.json({ 
      message: 'Trade ingested and verified',
      status: result.status,
      confidence: result.confidenceScore
    });

  } catch (error: unknown) {
    console.error('Ingestion Error:', error);
    return NextResponse.json({ error: 'Failed to ingest trade' }, { status: 500 });
  }
}
