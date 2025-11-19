// ============================================
// Content Analysis Service
// ============================================

import { AdapterFactory } from '@/src/adapters';
import { ContentAnalyzerPromptBuilder } from '@/src/prompts';
import type { AIProviderType, AnalysisResult, Comment } from '@/src/types';
import { AIProviderError } from '@/src/utils/errors';
import { logger } from '@/src/utils/logger';

export interface AnalysisRequest {
  comments: Comment[];
  provider?: AIProviderType;
  videoTitle?: string;
  maxComments?: number;
}

export class ContentAnalysisService {
  private promptBuilder = new ContentAnalyzerPromptBuilder();

  /**
   * Analyze comments using AI
   */
  async analyze(request: AnalysisRequest): Promise<AnalysisResult> {
    const { comments, provider = 'gemini', videoTitle, maxComments = 50 } = request;

    logger.info('Starting content analysis', {
      provider,
      commentsCount: comments.length,
      maxComments,
    });

    try {
      // 1. Get AI adapter
      const adapter = AdapterFactory.getAdapter(provider);

      // 2. Format comments
      const formattedComments = this.formatComments(comments, maxComments);

      // 3. Build prompt messages
      const messages = this.promptBuilder.build(formattedComments, {
        videoTitle,
        commentsCount: comments.length,
      });

      // 4. Call AI
      const response = await adapter.generate({
        messages,
        temperature: 0.7,
        maxTokens: 2000,
      });

      logger.info('AI analysis completed', {
        provider,
        model: response.model,
        usage: response.usage,
      });

      // 5. Parse and return result
      return this.parseResponse(response.content);
    } catch (error) {
      logger.error('Content analysis failed', { error, provider });
      throw error;
    }
  }

  /**
   * Format comments for AI analysis
   */
  private formatComments(comments: Comment[], maxComments: number): string {
    // Sort by like count (descending) to prioritize popular comments
    const sortedComments = [...comments]
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, maxComments);

    return sortedComments
      .map((c) => `- "${c.text}" (点赞: ${c.likeCount})`)
      .join('\n');
  }

  /**
   * Parse AI response to AnalysisResult
   */
  private parseResponse(content: string): AnalysisResult {
    try {
      // Clean up the response
      let cleaned = content
        // Remove markdown code blocks
        .replace(/```json\s*/gi, '')
        .replace(/```\s*$/gi, '')
        // Extract JSON object
        .replace(/^[^{]*({[\s\S]*})[^}]*$/, '$1')
        .trim();

      // Parse JSON
      const parsed = JSON.parse(cleaned);

      // Validate structure
      if (!parsed.report || !Array.isArray(parsed.evidence)) {
        throw new Error('Invalid response structure');
      }

      return {
        report: parsed.report,
        evidence: parsed.evidence.map((item: unknown) => {
          const evidence = item as Record<string, unknown>;
          return {
            insight: String(evidence.insight || ''),
            quote: String(evidence.quote || ''),
            sentiment: String(evidence.sentiment || ''),
          };
        }),
      };
    } catch (error) {
      logger.error('Failed to parse AI response', {
        error,
        content: content.substring(0, 500),
        contentLength: content.length,
        contentType: typeof content
      });

      // Return fallback result
      return {
        report: `AI 服务返回了无效的响应格式，请稍后重试。错误信息: ${error instanceof Error ? error.message : 'Unknown error'}`,
        evidence: [],
      };
    }
  }
}
