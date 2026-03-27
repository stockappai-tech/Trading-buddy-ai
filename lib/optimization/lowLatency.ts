/**
 * Low-Latency Response Optimization
 * Implements caching, streaming, and performance monitoring
 * Target: 100-200ms response time
 */

interface CachableResponse {
  key: string;
  content: string;
  timestamp: number;
  ttl: number; // Time to live in ms
}

class LowLatencyCache {
  private cache = new Map<string, CachableResponse>();
  private readonly maxSize = 100;
  private stats = {
    hits: 0,
    misses: 0,
    avgLatency: 0,
    latencies: [] as number[],
  };

  /**
   * Set cache entry with TTL
   */
  set(key: string, content: string, ttlSeconds = 3600): void {
    if (this.cache.size >= this.maxSize) {
      // Remove oldest entry
      const firstKey = this.cache.keys().next().value as string | undefined;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      key,
      content,
      timestamp: Date.now(),
      ttl: ttlSeconds * 1000,
    });
  }

  /**
   * Get cache entry if valid
   */
  get(key: string): string | null {
    const entry = this.cache.get(key);
    if (!entry) {
      this.stats.misses++;
      return null;
    }

    const age = Date.now() - entry.timestamp;
    if (age > entry.ttl) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;
    return entry.content;
  }

  /**
   * Record latency measurement
   */
  recordLatency(latencyMs: number): void {
    this.stats.latencies.push(latencyMs);
    if (this.stats.latencies.length > 100) {
      this.stats.latencies.shift();
    }

    this.stats.avgLatency =
      this.stats.latencies.reduce((a, b) => a + b, 0) / this.stats.latencies.length;
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate: this.stats.hits / (this.stats.hits + this.stats.misses),
      avgLatency: Math.round(this.stats.avgLatency),
      currentLatencies: this.stats.latencies.slice(-10),
    };
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
    this.stats = {
      hits: 0,
      misses: 0,
      avgLatency: 0,
      latencies: [],
    };
  }
}

/**
 * Response Streaming Handler
 * Implements chunked response delivery for low-latency
 */
class ResponseStreamer {
  /**
   * Convert text to chunks for streaming
   * Breaks on logical boundaries (sentences, phrases) for smooth playback
   */
  static createStreamChunks(text: string, chunkSize = 20): string[] {
    const sentences = text.match(/[^.!?]*[.!?]+/g) || [text];
    const chunks: string[] = [];
    let current = '';

    for (const sentence of sentences) {
      if ((current + sentence).length > chunkSize) {
        if (current) chunks.push(current.trim());
        current = sentence;
      } else {
        current += sentence;
      }
    }

    if (current) chunks.push(current.trim());
    return chunks;
  }

  /**
   * Simulate streaming for faster perceived latency
   * Returns chunks at ~50ms intervals (realistic TTS pacing)
   */
  static *streamChunks(text: string): Generator<string> {
    const chunks = this.createStreamChunks(text);
    for (const chunk of chunks) {
      yield chunk;
    }
  }

  /**
   * Estimate TTS duration for response
   */
  static estimateDuration(text: string): number {
    // Average speaking rate: ~150 words/minute = 2.5 words/second = 400ms/word
    const words = text.split(/\s+/).length;
    return Math.max(1000, words * 400); // Min 1 second
  }
}

/**
 * Pre-warming cache with common coaching responses
 */
export const PREWARMED_RESPONSES = {
  greeting:
    "Hello! I'm your trading coach. I'm here to help you improve your decision-making and manage risk. What would you like to discuss?",
  tradeAnalysis:
    'Let me help you analyze this trade. Tell me about your entry strategy, where you took your stop loss, and what your emotional state was during the trade.',
  riskManagement:
    "Risk management is the foundation of consistent trading. Remember: protect your capital first, profits second. How are you sizing your positions?",
  emotionManagement:
    "Emotions drive poor trading decisions. Take a breath. Before your next trade, pause and ask: Is this based on logic or emotion? What would disciplined you do?",
  recovered:
    "That's great progress. Consistency comes from following your plan through all market conditions. Keep reinforcing good habits.",
  challenge:
    "I see the challenge here. This is a learning opportunity. What specific change will you make in your next similar setup?",
};

/**
 * Singleton cache instance
 */
let cacheInstance: LowLatencyCache | null = null;

export function getLowLatencyCache(): LowLatencyCache {
  if (!cacheInstance) {
    cacheInstance = new LowLatencyCache();

    // Preload common responses
    Object.entries(PREWARMED_RESPONSES).forEach(([key, content]) => {
      cacheInstance!.set(`response-${key}`, content, 86400); // 24 hour TTL
    });
  }
  return cacheInstance;
}

export { LowLatencyCache, ResponseStreamer };
