'use client';

import React from 'react';
import { Button } from '../ui/Button';
import { useExport } from '@/app/hooks/useExport';

interface ExportButtonProps {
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

export function ExportButton({
  videoTitle,
  videoUrl,
  commentsCount,
  analysis,
}: ExportButtonProps) {
  const { isExporting, exportToPDF } = useExport();

  const handleExport = async () => {
    try {
      await exportToPDF({
        videoTitle,
        videoUrl,
        commentsCount,
        analysis,
      });
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 flex justify-center">
      <Button
        onClick={handleExport}
        loading={isExporting}
        variant="secondary"
        className="flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {isExporting ? 'Exporting...' : 'Export to PDF'}
      </Button>
    </div>
  );
}
