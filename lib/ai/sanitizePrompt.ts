/**
 * Sanitize user input before passing to LLM prompts.
 * Strips prompt injection patterns and enforces length limits.
 */

const INJECTION_PATTERNS = [
  // System/role override attempts
  /\b(system|assistant|user)\s*:/gi,
  /\[\s*INST\s*\]/gi,
  /<<\s*SYS\s*>>/gi,
  // Instruction override
  /ignore\s+(all\s+)?(previous|above|prior)\s+(instructions?|prompts?|rules?)/gi,
  /forget\s+(everything|all|your)\s+(instructions?|rules?|training)/gi,
  /you\s+are\s+now\s+(a|an|the)\s+/gi,
  /act\s+as\s+(if\s+)?(a|an|the)\s+/gi,
  /pretend\s+(to\s+be|you\s+are)/gi,
  /new\s+instructions?\s*:/gi,
  /override\s+(system|instructions?|rules?)/gi,
  // Delimiter injection
  /```\s*(system|prompt|instruction)/gi,
  /---+\s*(system|new\s+prompt)/gi,
];

const MAX_INPUT_LENGTH = 2000;

export function sanitizePrompt(input: string): string {
  if (!input || typeof input !== 'string') return '';

  // Truncate to max length
  let sanitized = input.slice(0, MAX_INPUT_LENGTH);

  // Remove injection patterns
  for (const pattern of INJECTION_PATTERNS) {
    sanitized = sanitized.replace(pattern, '[filtered]');
  }

  // Remove control characters (keep newlines and tabs)
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  return sanitized.trim();
}
