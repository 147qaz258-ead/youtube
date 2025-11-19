// ============================================
// useAnalysis Hook
// ============================================

import { useState } from 'react';
import { apiService, type LegacyAnalyzeResponse } from '@/app/services/api.service';
import type { AIProviderType } from '@/src/types';

interface AnalysisState {
  isLoading: boolean;
  data: LegacyAnalyzeResponse['data'] | null;
  error: string | null;
}

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    isLoading: false,
    data: null,
    error: null,
  });

  const analyze = async (url: string, provider?: AIProviderType) => {
    setState({ isLoading: true, data: null, error: null });

    try {
      const response = await apiService.analyze(url, provider);

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Analysis failed');
      }

      setState({ isLoading: false, data: response.data, error: null });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setState({ isLoading: false, data: null, error: errorMessage });
    }
  };

  const reset = () => {
    setState({ isLoading: false, data: null, error: null });
  };

  return {
    ...state,
    analyze,
    reset,
  };
}
