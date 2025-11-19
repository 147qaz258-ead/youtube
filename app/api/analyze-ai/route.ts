// ============================================
// AI Analysis API Route (Comments Only)
// ============================================

import { ContentAnalysisService } from '@/src/services/content-analysis.service';
import { analysisRequestSchema } from '@/src/validators/analysis.validator';
import { handleError, successResponse, errorResponse } from '@/src/utils/error-handler';
import { logger } from '@/src/utils/logger';
import type { Comment } from '@/src/types';

const contentAnalysisService = new ContentAnalysisService();

export async function POST(request: Request) {
  try {
    // 1. Parse and validate request
    const body = await request.json();
    const validated = analysisRequestSchema.parse(body);
    const { comments, provider, videoTitle, maxComments } = validated;

    logger.info('Received AI analysis request', {
      provider,
      commentsCount: comments.length,
      maxComments,
      videoTitle: videoTitle || 'Unknown Video'
    });

    // 2. Validate comments structure (basic validation is already done by zod)
    const validatedComments: Comment[] = comments.map((comment, index) => ({
      id: comment.id || `comment-${index}`,
      author: comment.author || 'Anonymous',
      text: comment.text,
      likeCount: comment.likeCount,
      publishedAt: comment.publishedAt || new Date().toISOString(),
      isReply: comment.isReply || false,
      parentId: comment.parentId
    }));

    // 3. Perform AI analysis
    const analysis = await contentAnalysisService.analyze({
      comments: validatedComments,
      provider,
      videoTitle,
      maxComments,
    });

    logger.info('AI analysis completed successfully', {
      provider,
      analysisReportLength: analysis.report.length,
      evidenceCount: analysis.evidence.length,
    });

    // 4. Return success response with analysis only
    return successResponse({
      analysis,
      provider,
      commentsAnalyzed: validatedComments.length,
    });
  } catch (error) {
    logger.error('AI analysis failed', { error });
    return handleError(error);
  }
}

// Support POST with URL for backward compatibility
export async function PUT(request: Request) {
  try {
    // This endpoint combines both comment fetching and AI analysis
    // for backward compatibility with existing workflows
    const body = await request.json();
    const { url, provider = 'gemini', maxComments = 50 } = body;

    if (!url) {
      return errorResponse('URL is required', 'URL_REQUIRED', 400);
    }

    // This would require YouTube API to fetch comments first
    // For now, we redirect to the separate workflow
    return errorResponse(
      'Please use the two-step workflow: first call /api/comments to fetch comments, then call /api/analyze-ai with the comments data',
      'USE_SEPARATE_WORKFLOW',
      400
    );
  } catch (error) {
    return handleError(error);
  }
}