// ============================================
// Export Request Validator
// ============================================

import { z } from 'zod';

const evidenceSchema = z.object({
  insight: z.string().min(1),
  quote: z.string().min(1),
  sentiment: z.string().min(1),
});

const analysisSchema = z.object({
  report: z.string().min(1),
  evidence: z.array(evidenceSchema),
});

export const exportRequestSchema = z.object({
  videoTitle: z.string().min(1).max(200),
  videoUrl: z.string().url(),
  commentsCount: z.number().int().positive(),
  analysis: analysisSchema,
});

export type ExportRequest = z.infer<typeof exportRequestSchema>;
