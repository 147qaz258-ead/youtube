// ============================================
// useSeparateAnalysis Hook
// ============================================

import { useState } from 'react';
import { apiService, type CommentsResponse, type AnalysisResponse } from '@/app/services/api.service';
import type { AIProviderType } from '@/src/types';

interface SeparateAnalysisState {
  isLoadingComments: boolean;
  isLoadingAnalysis: boolean;
  commentsData: CommentsResponse['data'] | null;
  analysisData: AnalysisResponse['data'] | null;
  commentsError: string | null;
  analysisError: string | null;
}

export function useSeparateAnalysis() {
  const [state, setState] = useState<SeparateAnalysisState>({
    isLoadingComments: false,
    isLoadingAnalysis: false,
    commentsData: null,
    analysisData: null,
    commentsError: null,
    analysisError: null,
  });

  const fetchComments = async (url: string) => {
    setState(prev => ({
      ...prev,
      isLoadingComments: true,
      commentsData: null,
      commentsError: null
    }));

    try {
      const response = await apiService.fetchComments(url);

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to fetch comments');
      }

      setState(prev => ({
        ...prev,
        isLoadingComments: false,
        commentsData: response.data,
        commentsError: null
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setState(prev => ({
        ...prev,
        isLoadingComments: false,
        commentsData: null,
        commentsError: errorMessage
      }));
      throw error;
    }
  };

  const analyzeComments = async (
    comments: Array<{ text: string; likeCount: number; author?: string }>,
    provider?: AIProviderType,
    videoTitle?: string
  ) => {
    setState(prev => ({
      ...prev,
      isLoadingAnalysis: true,
      analysisData: null,
      analysisError: null
    }));

    try {
      const response = await apiService.analyzeWithAI(comments, provider, videoTitle);

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Analysis failed');
      }

      setState(prev => ({
        ...prev,
        isLoadingAnalysis: false,
        analysisData: response.data,
        analysisError: null
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setState(prev => ({
        ...prev,
        isLoadingAnalysis: false,
        analysisData: null,
        analysisError: errorMessage
      }));
      throw error;
    }
  };

  const analyzeFull = async (url: string, provider?: AIProviderType) => {
    // First fetch comments, then analyze them
    const commentsData = await fetchComments(url);

    if (commentsData && commentsData.comments.length > 0) {
      await analyzeComments(commentsData.comments, provider, commentsData.title);
    }

    return {
      comments: state.commentsData,
      analysis: state.analysisData
    };
  };

  const reset = () => {
    setState({
      isLoadingComments: false,
      isLoadingAnalysis: false,
      commentsData: null,
      analysisData: null,
      commentsError: null,
      analysisError: null,
    });
  };

  return {
    ...state,
    fetchComments,
    analyzeComments,
    analyzeFull,
    reset,
  };
}