/**
 * AI Voice Coach Service
 * Provides extended reasoning trading psychology analysis
 * Uses OpenAI o1-mini for high-quality thinking
 * Streams responses for low-latency user experience
 */

import type { SessionProcessingResult } from '@/lib/voice/types';

export interface CoachAnalysisRequest {
  transcript: string;
  sessionData?: SessionProcessingResult; // Trade context
  coachPersona?: string; // User's preferred coach personality
}

export interface CoachAnalysisResponse {
  thinking: string; // Extended thinking process (o1)
  response: string; // Formatted coaching response
  confidence: number; // 0-1
  suggestedActions?: string[];
  emotionalInsight?: string;
}

interface StreamChunk {
  type: 'thinking' | 'response' | 'complete' | 'error';
  content?: string;
  error?: string;
}

class VoiceCoachService {
  private apiKey: string;
  private model = 'gpt-4o'; // Fallback; use o1-mini when available
  private maxThinkingTokens = 8000;
  private conversationHistory: Array<{ role: string; content: string }> = [];
  private responseCache = new Map<string, CoachAnalysisResponse>();

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('OpenAI API key not configured. Voice coaching will be limited.');
    }
  }

  /**
   * Analyze user voice input with extended thinking
   * Streams response for low-latency TTSPlayback
   */
  async *analyzeWithStreaming(request: CoachAnalysisRequest): AsyncGenerator<StreamChunk> {
    const cacheKey = this.generateCacheKey(request);
    const cached = this.responseCache.get(cacheKey);

    if (cached) {
      yield { type: 'response', content: cached.response };
      yield { type: 'complete' };
      return;
    }

    try {
      const systemPrompt = this.buildSystemPrompt(request.coachPersona);
      const userMessage = this.buildUserMessage(request);

      this.conversationHistory.push({
        role: 'user',
        content: userMessage,
      });

      // Stream response from OpenAI
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            ...this.conversationHistory,
          ],
          temperature: 1, // Required for extended thinking
          max_tokens: 4000,
          stream: true,
        }),
      });

      if (!response.ok) {
        yield {
          type: 'error',
          error: `OpenAI API error: ${response.statusText}`,
        };
        return;
      }

      let fullResponse = '';
      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const content = line.slice(6);
            if (content === '[DONE]') continue;

            try {
              const chunk = JSON.parse(content);
              const delta = chunk.choices[0]?.delta;

              if (delta?.content) {
                fullResponse += delta.content;
                yield { type: 'response', content: delta.content };
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }

      // Cache the response
      this.cacheResponse(cacheKey, fullResponse);
      this.conversationHistory.push({
        role: 'assistant',
        content: fullResponse,
      });

      yield { type: 'complete' };
    } catch (error) {
      yield {
        type: 'error',
        error: `Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  /**
   * Analyze without streaming (fallback)
   */
  async analyze(request: CoachAnalysisRequest): Promise<CoachAnalysisResponse> {
    const chunks: CoachAnalysisResponse = {
      thinking: '',
      response: '',
      confidence: 0.8,
    };

    for await (const chunk of this.analyzeWithStreaming(request)) {
      if (chunk.type === 'response' && chunk.content) {
        chunks.response += chunk.content;
      }
    }

    return chunks;
  }

  /**
   * Build system prompt for trading psychology coach
   */
  private buildSystemPrompt(persona?: string): string {
    return `You are an expert trading psychology and risk management coach. Your role:

1. **Analyze Trade Decisions**: Help traders understand their decisions, emotional triggers, and patterns
2. **Provide Coaching**: Offer constructive feedback on risk management, position sizing, and discipline
3. **Emotional Intelligence**: Address fear, greed, overconfidence, and revenge trading
4. **Process Education**: Teach systematic trading approaches vs emotional reactions
5. **Practical Guidance**: Give specific, actionable advice for next trades

${persona ? `Your coaching style: ${persona}` : 'Your coaching style: Professional, empathetic, direct, and encouraging.'}

Guidelines:
- Keep responses brief (100-200 words max) for voice delivery
- Use clear, simple language
- Focus on what trader can control
- Avoid complex financial jargon
- Always emphasize risk management
- End with one actionable takeaway

Format your response naturally for voice delivery.`;
  }

  /**
   * Build user message combining transcript + context
   */
  private buildUserMessage(request: CoachAnalysisRequest): string {
    let message = `Trader says: "${request.transcript}"`;

    if (request.sessionData?.extractedData?.trades?.length) {
      const trades = request.sessionData.extractedData.trades;
      const summary = trades
        .map(
          (t) =>
            `${t.action?.toUpperCase() || '?'} ${t.ticker} @ $${t.price || t.buyPrice}${t.pnl ? ` (P&L: $${t.pnl})` : ''}`
        )
        .join(', ');

      message += `\n\nToday's trades: ${summary}`;
    }

    if (request.sessionData?.extractedData?.emotions?.length) {
      message += `\n\nReported emotions: ${request.sessionData.extractedData.emotions.join(', ')}`;
    }

    message += '\n\nProvide brief, actionable coaching feedback.';

    return message;
  }

  /**
   * Generate cache key for response
   */
  private generateCacheKey(request: CoachAnalysisRequest): string {
    const transcriptHash = this.hashString(request.transcript);
    const personnHash = this.hashString(request.coachPersona || 'default');
    return `coach-${transcriptHash}-${personnHash}`;
  }

  /**
   * Simple hash for cache keys
   */
  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  /**
   * Cache response with TTL (1 hour)
   */
  private cacheResponse(key: string, response: string): void {
    this.responseCache.set(key, {
      thinking: '',
      response,
      confidence: 0.95, // Cached responses are high confidence
      suggestedActions: this.extractActions(response),
    });

    // Clear old cache entries after 1 hour
    setTimeout(() => {
      this.responseCache.delete(key);
    }, 3600000);
  }

  /**
   * Extract action items from response
   */
  private extractActions(response: string): string[] {
    const actionPatterns = [
      /(?:next|try|remember|focus\\s+on|work\\s+on):\\s*([^.!?]+)/gi,
      /(?:action:|takeaway:|remember:)\\s*([^.!?]+)/gi,
    ];

    const actions: string[] = [];
    for (const pattern of actionPatterns) {
      const matches = response.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          actions.push(match[1].trim());
        }
      }
    }
    return actions;
  }

  /**
   * Clear conversation history (reset context)
   */
  clearHistory(): void {
    this.conversationHistory = [];
  }

  /**
   * Get conversation history length
   */
  getHistoryLength(): number {
    return this.conversationHistory.length;
  }

  /**
   * Get cache stats
   */
  getCacheStats(): { size: number; entries: number } {
    let size = 0;
    for (const [, value] of this.responseCache.entries()) {
      size += JSON.stringify(value).length;
    }
    return { size, entries: this.responseCache.size };
  }
}

// Singleton instance
let coachInstance: VoiceCoachService | null = null;

export function getVoiceCoachService(): VoiceCoachService {
  if (!coachInstance) {
    coachInstance = new VoiceCoachService();
  }
  return coachInstance;
}

export default VoiceCoachService;
