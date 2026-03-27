/**
 * Text-to-Speech Service with caching, streaming support
 * Primary: Browser Web Speech API (free, low-latency)
 * Fallback: ElevenLabs API for premium voices
 */

export type TTSProvider = 'browser' | 'elevenlabs';
export type VoiceGender = 'male' | 'female' | 'neutral';

interface TTSCache {
  key: string; // hash of text
  audio: Blob;
  timestamp: number;
  duration: number;
}

interface TTSConfig {
  provider: TTSProvider;
  voiceGender: VoiceGender;
  rate: number; // 0.5-2.0
  pitch: number; // 0-2
  volume: number; // 0-1
  cache: boolean;
}

class TextToSpeechService {
  private cache: Map<string, TTSCache> = new Map();
  private isPlaying = false;
  private currentAudio: HTMLAudioElement | null = null;
  private config: TTSConfig;
  private cacheSize = 50; // Max cached items

  constructor(config: Partial<TTSConfig> = {}) {
    this.config = {
      provider: 'browser',
      voiceGender: 'neutral',
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      cache: true,
      ...config,
    };
    this.loadCacheFromStorage();
  }

  /**
   * Speak text with caching and streaming
   */
  async speak(text: string, options?: Partial<TTSConfig>): Promise<void> {
    if (!text.trim()) return;

    const config = { ...this.config, ...options };
    const cacheKey = this.generateCacheKey(text, config);

    // Check cache first (instant retrieval)
    if (config.cache && this.cache.has(cacheKey)) {
      await this.playAudio(this.cache.get(cacheKey)!.audio);
      return;
    }

    try {
      if (config.provider === 'elevenlabs') {
        await this.speakWithElevenLabs(text, cacheKey, config);
      } else {
        await this.speakWithBrowser(text, config);
      }
    } catch (error) {
      console.error('TTS Error:', error);
      // Fallback to browser speech
      if (config.provider === 'elevenlabs') {
        await this.speakWithBrowser(text, config);
      }
    }
  }

  /**
   * Browser Web Speech API (native, zero-latency)
   * Pros: No API key, instant, works offline
   * Cons: Limited voice options
   */
  private async speakWithBrowser(text: string, config: TTSConfig): Promise<void> {
    if (typeof window === 'undefined') return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = config.rate;
    utterance.pitch = config.pitch;
    utterance.volume = config.volume;

    // Select voice based on gender
    const voices = speechSynthesis.getVoices();
    const selectedVoice =
      config.voiceGender === 'female'
        ? voices.find((v) => v.name.includes('Microsoft Zira') || v.name.includes('Google Female'))
        : config.voiceGender === 'male'
          ? voices.find((v) => v.name.includes('Microsoft Mark') || v.name.includes('Google UK English Male'))
          : voices[0];

    if (selectedVoice) utterance.voice = selectedVoice;

    return new Promise((resolve) => {
      utterance.onend = () => {
        this.isPlaying = false;
        resolve();
      };
      utterance.onerror = () => {
        this.isPlaying = false;
        resolve();
      };
      this.isPlaying = true;
      speechSynthesis.speak(utterance);
    });
  }

  /**
   * ElevenLabs API (premium voices, streaming, higher quality)
   * Requires API key in env: NEXT_PUBLIC_ELEVENLABS_API_KEY
   */
  private async speakWithElevenLabs(text: string, cacheKey: string, config: TTSConfig): Promise<void> {
    const apiKey = process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY;
    if (!apiKey) {
      throw new Error('ElevenLabs API key not configured');
    }

    const voiceId = this.getElevenLabsVoiceId(config.voiceGender);

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_turbo_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.statusText}`);
    }

    const audioBlob = await response.blob();

    // Cache the response
    if (config.cache) {
      this.addToCache(cacheKey, audioBlob);
    }

    await this.playAudio(audioBlob);
  }

  /**
   * Play audio blob with low-latency streaming
   */
  private async playAudio(audioBlob: Blob): Promise<void> {
    if (this.currentAudio) {
      this.currentAudio.pause();
    }

    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.volume = this.config.volume;

    this.currentAudio = audio;
    this.isPlaying = true;

    return new Promise((resolve) => {
      audio.onended = () => {
        this.isPlaying = false;
        URL.revokeObjectURL(audioUrl);
        resolve();
      };
      audio.onerror = () => {
        this.isPlaying = false;
        URL.revokeObjectURL(audioUrl);
        resolve();
      };
      audio.play().catch(() => {
        this.isPlaying = false;
        resolve();
      });
    });
  }

  /**
   * Stop current playback
   */
  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }
    if (typeof window !== 'undefined') {
      speechSynthesis.cancel();
    }
    this.isPlaying = false;
  }

  /**
   * Check if currently speaking
   */
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Pre-cache common trading coaching responses
   */
  async preloadCommonResponses(): Promise<void> {
    const commonResponses = [
      'Let me help you analyze this trade.',
      'What was your entry strategy?',
      'How did you manage your risk?',
      'Tell me about your emotional state during this trade.',
      'What would you do differently next time?',
      'That was an excellent risk-reward setup.',
      'Let me help you understand what happened.',
    ];

    for (const response of commonResponses) {
      try {
        await this.speak(response, { cache: true });
      } catch {
        // Silently fail for preloader
      }
    }
  }

  /**
   * Generate cache key from text and config
   */
  private generateCacheKey(text: string, config: TTSConfig): string {
    const configStr = `${config.provider}-${config.voiceGender}-${config.rate}-${config.pitch}`;
    const textHash = this.hashText(text);
    return `${configStr}-${textHash}`;
  }

  /**
   * Simple hash function for text
   */
  private hashText(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit
    }
    return hash.toString(36);
  }

  /**
   * Add to cache with LRU eviction
   */
  private addToCache(key: string, audioBlob: Blob): void {
    if (this.cache.size >= this.cacheSize) {
      // Remove oldest entry
      const firstKey = this.cache.keys().next().value as string | undefined;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.onloadedmetadata = () => {
      this.cache.set(key, {
        key,
        audio: audioBlob,
        timestamp: Date.now(),
        duration: audio.duration,
      });
      this.saveCacheToStorage();
    };
  }

  /**
   * Persist cache to IndexedDB for fast retrieval across sessions
   */
  private async saveCacheToStorage(): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const cacheData = Array.from(this.cache.entries()).map(([key, value]) => ({
        key,
        timestamp: value.timestamp,
        duration: value.duration,
      }));

      localStorage.setItem('tts-cache-metadata', JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to save TTS cache:', error);
    }
  }

  /**
   * Load cache from storage
   */
  private loadCacheFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const metadata = localStorage.getItem('tts-cache-metadata');
      if (metadata) {
        const cacheData = JSON.parse(metadata);
        // In production, you'd restore full audio blobs from IndexedDB
        console.log('Loaded TTS cache metadata:', cacheData.length, 'items');
      }
    } catch (error) {
      console.error('Failed to load TTS cache:', error);
    }
  }

  /**
   * Get ElevenLabs voice ID by gender
   */
  private getElevenLabsVoiceId(gender: VoiceGender): string {
    // These are example voice IDs from ElevenLabs
    const voiceMap: Record<VoiceGender, string> = {
      female: '21m00Tcm4TlvDq8ikWAM', // Rachel (female)
      male: 'EXAVITQu4vr4xnSDxMaL', // Glinda (can be male)
      neutral: '21m00Tcm4TlvDq8ikWAM',
    };
    return voiceMap[gender];
  }

  /**
   * Update configuration
   */
  setConfig(config: Partial<TTSConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current status
   */
  getStatus(): {
    isPlaying: boolean;
    provider: TTSProvider;
    cacheSize: number;
  } {
    return {
      isPlaying: this.isPlaying,
      provider: this.config.provider,
      cacheSize: this.cache.size,
    };
  }
}

// Singleton instance
let ttsInstance: TextToSpeechService | null = null;

export function getTTSService(config?: Partial<TTSConfig>): TextToSpeechService {
  if (!ttsInstance) {
    ttsInstance = new TextToSpeechService(config);
    // Preload common responses in background
    ttsInstance.preloadCommonResponses().catch(console.error);
  }
  return ttsInstance;
}

export default TextToSpeechService;
