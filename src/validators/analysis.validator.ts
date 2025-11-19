// ============================================
// AI Analysis Request Validator
// ============================================

import { z } from 'zod';

export const analysisRequestSchema = z.object({
  comments: z.array(
    z.object({
      text: z.string().min(1, 'Comment text cannot be empty'),
      likeCount: z.number().int().min(0, 'Like count must be non-negative'),
      author: z.string().optional().default('Anonymous'),
      id: z.string().optional(),
      publishedAt: z.string().optional(),
      isReply: z.boolean().optional().default(false),
      parentId: z.string().optional()
    })
  ).min(1, 'At least one comment is required'),

  provider: z
    .enum(['openai', 'claude', 'gemini', 'glm', 'local'])
    .optional()
    .default('gemini'),

  videoTitle: z
    .string()
    .optional(),

  maxComments: z
    .number()
    .int()
    .min(1, 'Must analyze at least 1 comment')
    .max(500, 'Cannot analyze more than 500 comments')
    .optional()
    .default(50),
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;