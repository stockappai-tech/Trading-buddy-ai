/**
 * Coach Streaming API Endpoint
 * Provides real-time AI coaching with streaming responses
 * Low-latency responses optimized for voice playback
 */

import { getVoiceCoachService, type CoachAnalysisRequest } from '@/lib/ai/voiceCoach';
import { sanitizePrompt } from '@/lib/ai/sanitizePrompt';
import type { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 30; // Max 30 seconds for streaming

/**
 * POST /api/coach/stream
 * Stream coaching response for user transcript
 * Returns Server-Sent Events (SSE) for real-time delivery
 */
export async function POST(request: NextRequest) {
  try {
    const body: CoachAnalysisRequest = await request.json();

    // Sanitize user input to prevent prompt injection
    const sanitizedTranscript = sanitizePrompt(body.transcript || '');

    if (!sanitizedTranscript || sanitizedTranscript.length === 0) {
      return new Response(JSON.stringify({ error: 'Transcript required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sanitizedBody: CoachAnalysisRequest = {
      ...body,
      transcript: sanitizedTranscript,
    };

    // Create readable/writable stream for SSE
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          const coachService = getVoiceCoachService();

          // Send initial event
          controller.enqueue(encoder.encode('data: {"type":"start"}\n\n'));

          // Stream analysis
          for await (const chunk of coachService.analyzeWithStreaming(sanitizedBody)) {
            const dataStr = JSON.stringify(chunk);
            controller.enqueue(encoder.encode(`data: ${dataStr}\n\n`));

            if (chunk.type === 'complete' || chunk.type === 'error') {
              break;
            }
          }

          controller.close();
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'error',
                error: errorMessage,
              })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Content-Encoding': 'identity', // Don't compress for SSE
        'X-Accel-Buffering': 'no', // Nginx: don't buffer
      },
    });
  } catch (error) {
    console.error('Coach stream error:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal server error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

/**
 * GET /api/coach/cache-stats
 * Get cache statistics for monitoring
 */
export async function GET(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (path.includes('cache-stats')) {
    const coachService = getVoiceCoachService();
    const stats = coachService.getCacheStats();
    return new Response(JSON.stringify(stats), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
  });
}
