// ============================================
// API Service
// ============================================

import type { AIProviderType } from '@/src/types';

export interface CommentsResponse {
  success: boolean;
  data?: {
    videoId: string;
    title: string;
    commentsCount: number;
    comments: Array<{
      author: string;
      text: string;
      likeCount: number;
    }>;
  };
  error?: {
    message: string;
    code: string;
  };
}

export interface AnalysisResponse {
  success: boolean;
  data?: {
    analysis: {
      report: string;
      evidence: Array<{
        insight: string;
        quote: string;
        sentiment: string;
      }>;
    };
    provider: string;
    commentsAnalyzed: number;
  };
  error?: {
    message: string;
    code: string;
  };
}

// Legacy interface for backward compatibility
export interface LegacyAnalyzeResponse {
  success: boolean;
  data?: {
    videoId: string;
    title: string;
    commentsCount: number;
    comments: Array<{
      author: string;
      text: string;
      likeCount: number;
    }>;
    analysis: {
      report: string;
      evidence: Array<{
        insight: string;
        quote: string;
        sentiment: string;
      }>;
    };
  };
  error?: {
    message: string;
    code: string;
  };
}

export interface ExportRequest {
  videoTitle: string;
  videoUrl: string;
  commentsCount: number;
  analysis: {
    report: string;
    evidence: Array<{
      insight: string;
      quote: string;
      sentiment: string;
    }>;
  };
}

class ApiService {
  private baseUrl = '/api';

  /**
   * Fetch comments from YouTube video (new separated endpoint)
   */
  async fetchComments(url: string): Promise<CommentsResponse> {
    const response = await fetch(`${this.baseUrl}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Analyze comments using AI (new separated endpoint)
   */
  async analyzeWithAI(
    comments: Array<{ text: string; likeCount: number; author?: string }>,
    provider?: AIProviderType,
    videoTitle?: string,
    maxComments?: number
  ): Promise<AnalysisResponse> {
    const response = await fetch(`${this.baseUrl}/analyze-ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        comments,
        provider,
        videoTitle,
        maxComments
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Legacy method for backward compatibility
   * Analyze YouTube video comments (combined approach)
   */
  async analyze(url: string, provider?: AIProviderType): Promise<LegacyAnalyzeResponse> {
    const response = await fetch(`${this.baseUrl}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, provider }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Export analysis to PDF
   */
  async exportToPDF(data: ExportRequest): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.blob();
  }
}

export const apiService = new ApiService();
