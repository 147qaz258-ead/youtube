// ============================================
// Comments API Route
// ============================================

import { extractVideoId, fetchVideoMetadata, fetchYouTubeComments } from '@/src/utils/youtube';
import { commentsRequestSchema } from '@/src/validators/comments.validator';
import { handleError, successResponse, errorResponse } from '@/src/utils/error-handler';
import { getEnv } from '@/src/config/env';
import { logger } from '@/src/utils/logger';

export async function POST(request: Request) {
  try {
    // 1. Parse and validate request
    const body = await request.json();
    const validated = commentsRequestSchema.parse(body);

    logger.info('Received comments request', { url: validated.url });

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

    // 6. Return success response with only comments and metadata
    return successResponse({
      videoId,
      title: videoTitle,
      commentsCount: comments.length,
      comments,
    });
  } catch (error) {
    return handleError(error);
  }
}

// Support GET method for simple video info fetching
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
      return errorResponse('URL parameter is required', 'URL_REQUIRED', 400);
    }

    logger.info('Received video info request', { url });

    // 2. Get environment config
    const env = getEnv();

    // 3. Extract video ID
    const videoId = extractVideoId(url);
    if (!videoId) {
      return errorResponse('Invalid YouTube URL', 'INVALID_URL', 400);
    }

    // 4. Fetch video metadata only
    const metadata = await fetchVideoMetadata(videoId, env.YOUTUBE_API_KEY);

    if (!metadata) {
      return errorResponse(
        'Video not found or unavailable',
        'VIDEO_NOT_FOUND',
        404
      );
    }

    // 5. Return success response with video metadata only
    return successResponse({
      videoId: metadata.id,
      title: metadata.title,
      channelTitle: metadata.channelTitle,
      publishedAt: metadata.publishedAt,
      viewCount: metadata.viewCount,
      commentCount: metadata.commentCount,
    });
  } catch (error) {
    return handleError(error);
  }
}