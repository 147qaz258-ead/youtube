"use client";

import React, { useCallback, useEffect } from "react";
import { useAnalysis } from "./hooks/useAnalysis";
import { useSeparateAnalysis } from "./hooks/useSeparateAnalysis";
import { useToast } from "./hooks/useToast";
import { AnalysisForm } from "./components/features/AnalysisForm";
import { VideoInfo } from "./components/features/VideoInfo";
import { CommentList } from "./components/features/CommentList";
import { AnalysisReport } from "./components/features/AnalysisReport";
import { EvidenceGrid } from "./components/features/EvidenceGrid";
import { ExportButton } from "./components/features/ExportButton";
import { Toast } from "./components/ui/Toast";

export default function HomePage() {
  const { isLoading, data, error, analyze } = useAnalysis(); // Legacy hook for fallback
  const {
    isLoadingComments,
    isLoadingAnalysis,
    commentsData,
    analysisData,
    commentsError,
    analysisError,
    analyzeFull
  } = useSeparateAnalysis();

  const { toast, showToast, hideToast } = useToast();

  // Show toast when errors occur
  useEffect(() => {
    if (error) {
      showToast(error, 'error');
    }
    if (commentsError) {
      showToast(`Failed to fetch comments: ${commentsError}`, 'error');
    }
    if (analysisError) {
      showToast(`AI analysis failed: ${analysisError}`, 'info');
    }
  }, [error, commentsError, analysisError, showToast]);

  // Handle analyze with new separated workflow
  const handleAnalyze = useCallback(async (url: string, provider: any) => {
    try {
      await analyzeFull(url, provider);
    } catch (error) {
      console.error('Analysis failed:', error);
      // The hook will handle the error states and toasts
    }
  }, [analyzeFull]);

  // Determine if any loading is happening
  const isLoadingAny = isLoading || isLoadingComments || isLoadingAnalysis;

  // Use commentsData if available, otherwise fall back to legacy data
  const currentCommentsData = commentsData || data;

  // Combine data for rendering
  const combinedData = currentCommentsData ? {
    ...currentCommentsData,
    analysis: analysisData?.analysis || data?.analysis
  } : null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Discover User Pain Points
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Automatically extract and analyze user feedback from YouTube comments to uncover actionable insights
          </p>
        </div>

        {/* Analysis Form */}
        <AnalysisForm onSubmit={handleAnalyze} isLoading={isLoadingAny} />

        {/* Toast Notification */}
        {toast.isVisible && (
          <Toast message={toast.message} type={toast.type} onClose={hideToast} />
        )}

        {/* Results */}
        {combinedData && (
          <>
            {/* Video Info */}
            <VideoInfo title={combinedData.title} commentsCount={combinedData.commentsCount} />

            {/* Comments List */}
            {combinedData.comments.length > 0 && (
              <CommentList comments={combinedData.comments} />
            )}

            {/* Analysis Report */}
            {combinedData.analysis?.report && (
              <AnalysisReport report={combinedData.analysis.report} />
            )}

            {/* Evidence Grid */}
            {combinedData.analysis?.evidence && combinedData.analysis.evidence.length > 0 && (
              <EvidenceGrid evidence={combinedData.analysis.evidence} />
            )}

            {/* Export Button */}
            {combinedData.analysis && (
              <ExportButton
                videoTitle={combinedData.title}
                videoUrl={`https://youtube.com/watch?v=${combinedData.videoId}`}
                commentsCount={combinedData.commentsCount}
                analysis={combinedData.analysis}
              />
            )}
          </>
        )}

        {/* Loading Status Indicators */}
        {(isLoadingComments || isLoadingAnalysis) && (
          <div className="max-w-3xl mx-auto mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-blue-700">
                {isLoadingComments && !isLoadingAnalysis && 'Fetching comments...'}
                {!isLoadingComments && isLoadingAnalysis && 'Analyzing with AI...'}
                {isLoadingComments && isLoadingAnalysis && 'Processing...'}
              </span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
