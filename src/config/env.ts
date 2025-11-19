// ============================================
// Environment Variable Validation
// ============================================

import { z } from 'zod';
import { ConfigurationError } from '@/src/utils/errors';

const envSchema = z.object({
  // AI Provider API Keys (at least one required)
  OPENAI_API_KEY: z.string().optional(),
  CLAUDE_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GLM_API_KEY: z.string().optional(),
  
  // YouTube API
  YOUTUBE_API_KEY: z.string().min(1, 'YOUTUBE_API_KEY is required'),
  
  // Application Settings
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DEFAULT_AI_PROVIDER: z.enum(['openai', 'claude', 'gemini', 'glm', 'local']).default('gemini'),
  AI_TIMEOUT_MS: z.string().default('30000').transform(Number).pipe(z.number().positive()),
  MAX_RETRIES: z.string().default('3').transform(Number).pipe(z.number().int().positive()),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().default('60000').transform(Number).pipe(z.number().positive()),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('10').transform(Number).pipe(z.number().int().positive()),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | null = null;

/**
 * Validate and return environment variables
 * Throws ConfigurationError if validation fails
 */
export function validateEnv(): Env {
  if (cachedEnv) {
    return cachedEnv;
  }

  try {
    cachedEnv = envSchema.parse(process.env);
    
    // Validate at least one AI provider is configured
    const hasAIProvider =
      cachedEnv.OPENAI_API_KEY ||
      cachedEnv.CLAUDE_API_KEY ||
      cachedEnv.GEMINI_API_KEY ||
      cachedEnv.GLM_API_KEY;
    
    if (!hasAIProvider) {
      throw new ConfigurationError(
        'At least one AI provider API key must be configured (OPENAI_API_KEY, CLAUDE_API_KEY, GEMINI_API_KEY, or GLM_API_KEY)'
      );
    }
    
    return cachedEnv;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
      throw new ConfigurationError(`Invalid environment variables: ${issues}`);
    }
    throw error;
  }
}

/**
 * Get validated environment variables
 */
export function getEnv(): Env {
  return validateEnv();
}
