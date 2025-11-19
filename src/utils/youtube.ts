// ============================================
// YouTube Data Utilities
// ============================================

import type { Comment, VideoMetadata } from '@/src/types';
import { logger } from './logger';

/**
 * Extract video ID from YouTube URL
 */
export function extractVideoId(url: string): string | null {
  try {
    const parsedUrl = new URL(url);

    // Check if it's a YouTube domain
    if (
      parsedUrl.hostname !== 'www.youtube.com' &&
      parsedUrl.hostname !== 'youtube.com' &&
      parsedUrl.hostname !== 'youtu.be'
    ) {
      return null;
    }

    // Handle youtu.be short URLs
    if (parsedUrl.hostname === 'youtu.be') {
      return parsedUrl.pathname.slice(1);
    }

    // Handle youtube.com URLs
    return parsedUrl.searchParams.get('v');
  } catch (error) {
    logger.error('Failed to parse YouTube URL', { error, url });
    return null;
  }
}

/**
 * Fetch video metadata from YouTube API
 */
export async function fetchVideoMetadata(
  videoId: string,
  apiKey: string
): Promise<VideoMetadata | null> {
  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${apiKey}&part=snippet,statistics`;
    const response = await fetch(url);

    if (!response.ok) {
      logger.error('Failed to fetch video metadata', {
        status: response.status,
        statusText: response.statusText,
      });
      return null;
    }

    const data = await response.json();
    const video = data.items?.[0];

    if (!video) {
      return null;
    }

    return {
      id: videoId,
      title: video.snippet?.title || 'Unknown Video',
      channelTitle: video.snippet?.channelTitle,
      publishedAt: video.snippet?.publishedAt,
      viewCount: parseInt(video.statistics?.viewCount || '0', 10),
      commentCount: parseInt(video.statistics?.commentCount || '0', 10),
    };
  } catch (error) {
    logger.error('Error fetching video metadata', { error, videoId });
    return null;
  }
}

/**
 * Fetch comments from YouTube API with pagination
 */
export async function fetchYouTubeComments(
  videoId: string,
  apiKey: string,
  maxPages = 5
): Promise<Comment[]> {
  const allComments: Comment[] = [];
  let nextPageToken: string | undefined;

  logger.info('Starting to fetch YouTube comments', { videoId, maxPages });

  for (let page = 0; page < maxPages; page++) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/commentThreads?videoId=${videoId}&key=${apiKey}&part=snippet,replies&maxResults=100&textFormat=plainText${
        nextPageToken ? `&pageToken=${nextPageToken}` : ''
      }`;

      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('Failed to fetch comments page', {
          page,
          status: response.status,
          error: errorText,
        });
        break;
      }

      const data = await response.json();
      const pageComments: Comment[] = [];

      // Process top-level comments
      data.items?.forEach((item: any) => {
        const snippet = item.snippet.topLevelComment.snippet;
        pageComments.push({
          id: item.snippet.topLevelComment.id,
          author: snippet.authorDisplayName,
          text: snippet.textOriginal,
          likeCount: snippet.likeCount,
          publishedAt: snippet.publishedAt,
          isReply: false,
        });

        // Process replies
        if (item.replies) {
          item.replies.comments.forEach((reply: any) => {
            const replySnippet = reply.snippet;
            pageComments.push({
              id: reply.id,
              author: replySnippet.authorDisplayName,
              text: replySnippet.textOriginal,
              likeCount: replySnippet.likeCount,
              publishedAt: replySnippet.publishedAt,
              isReply: true,
              parentId: item.snippet.topLevelComment.id,
            });
          });
        }
      });

      allComments.push(...pageComments);
      logger.debug(`Fetched page ${page + 1}`, { commentsCount: pageComments.length });

      nextPageToken = data.nextPageToken;
      if (!nextPageToken) {
        break;
      }
    } catch (error) {
      logger.error('Error fetching comments page', { error, page });
      break;
    }
  }

  logger.info('Finished fetching YouTube comments', {
    videoId,
    totalComments: allComments.length,
  });

  return allComments;
}
