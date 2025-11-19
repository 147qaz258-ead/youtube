// ============================================
// useExport Hook
// ============================================

import { useState } from 'react';
import { apiService, type ExportRequest } from '@/app/services/api.service';

export function useExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportToPDF = async (data: ExportRequest) => {
    setIsExporting(true);
    setError(null);

    try {
      const blob = await apiService.exportToPDF(data);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analysis-report-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();

      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setIsExporting(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Export failed';
      setError(errorMessage);
      setIsExporting(false);
      throw error;
    }
  };

  return {
    isExporting,
    error,
    exportToPDF,
  };
}
