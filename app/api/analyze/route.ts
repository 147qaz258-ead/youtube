// ============================================
// Analyze API Route
// ============================================

import { ContentAnalysisService } from '@/src/services/content-analysis.service';
import { analyzeRequestSchema } from '@/src/validators/analyze.validator';
import { extractVideoId, fetchVideoMetadata, fetchYouTubeComments } from '@/src/utils/youtube';
import { handleError, successResponse, errorResponse } from '@/src/utils/error-handler';
import { getEnv } from '@/src/config/env';
import { logger } from '@/src/utils/logger';

const contentAnalysisService = new ContentAnalysisService();

export async function POST(request: Request) {
  try {
    // 1. Parse and validate request
    const body = await request.json();
    const validated = analyzeRequestSchema.parse(body);

    logger.info('Received analyze request', { url: validated.url, provider: validated.provider });

    // 2. Get environment config
    const env = getEnv();

    // 3. Extract video ID
    const videoId = extractVideoId(validated.url);
    if (!videoId) {
      return errorResponse('Invalid YouTube URL', 'INVALID_URL', 400);
    }

    // 4. Fetch video metadata
    const metadata = await fetchVideoMetadata(videoId, env.YOUTUBE_API_KEY);
    const videoTitle = metadata?.title || 'Unknown Video';

    // 5. Fetch comments
    const comments = await fetchYouTubeComments(videoId, env.YOUTUBE_API_KEY);

    if (comments.length === 0) {
      return errorResponse(
        'No comments found for this video',
        'NO_COMMENTS',
        404
      );
    }

    // 6. Analyze comments with AI
    const analysis = await contentAnalysisService.analyze({
      comments,
      provider: validated.provider,
      videoTitle,
      maxComments: validated.maxComments,
    });

    // 7. Return success response
    return successResponse({
      videoId,
      title: videoTitle,
      commentsCount: comments.length,
      comments,
      analysis,
    });
  } catch (error) {
    return handleError(error);
  }
}
