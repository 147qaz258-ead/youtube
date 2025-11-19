// ============================================
// Analyze Request Validator
// ============================================

import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  url: z
    .string()
    .url('Invalid URL format')
    .refine(
      (url) => {
        try {
          const parsed = new URL(url);
          return (
            parsed.hostname === 'www.youtube.com' ||
            parsed.hostname === 'youtube.com' ||
            parsed.hostname === 'youtu.be'
          );
        } catch {
          return false;
        }
      },
      { message: 'Must be a valid YouTube URL' }
    ),

  provider: z
    .enum(['openai', 'claude', 'gemini', 'glm', 'local'])
    .optional()
    .default('gemini'),

  maxComments: z
    .number()
    .int()
    .min(1, 'Must analyze at least 1 comment')
    .max(500, 'Cannot analyze more than 500 comments')
    .optional()
    .default(100),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
