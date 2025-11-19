// ============================================
// Comments Request Validator
// ============================================

import { z } from 'zod';

export const commentsRequestSchema = z.object({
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
});

export type CommentsRequest = z.infer<typeof commentsRequestSchema>;