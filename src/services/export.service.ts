// ============================================
// PDF Export Service
// ============================================

import { jsPDF } from 'jspdf';
import type { AnalysisResult } from '@/src/types';
import { logger } from '@/src/utils/logger';

export interface ExportRequest {
  videoTitle: string;
  videoUrl: string;
  analysis: AnalysisResult;
  metadata: {
    exportDate: string;
    commentsCount: number;
  };
}

export class ExportService {
  /**
   * Generate PDF report from analysis result
   */
  async generatePDF(request: ExportRequest): Promise<Buffer> {
    logger.info('Generating PDF report', {
      videoTitle: request.videoTitle,
      evidenceCount: request.analysis.evidence.length,
    });

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    let yPosition = 20;

    // 1. Add title
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Content Analysis Report', 20, yPosition);
    yPosition += 15;

    // 2. Add metadata
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Video: ${this.truncateText(request.videoTitle, 80)}`, 20, yPosition);
    yPosition += 7;
    doc.text(`URL: ${this.truncateText(request.videoUrl, 80)}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Export Date: ${request.metadata.exportDate}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Comments Analyzed: ${request.metadata.commentsCount}`, 20, yPosition);
    yPosition += 15;

    // 3. Add analysis report
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Analysis Report', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const reportLines = doc.splitTextToSize(request.analysis.report, 170);
    
    for (const line of reportLines) {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, 20, yPosition);
      yPosition += 5;
    }

    yPosition += 10;

    // 4. Add evidence section
    if (request.analysis.evidence.length > 0) {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('User Evidence', 20, yPosition);
      yPosition += 10;

      request.analysis.evidence.forEach((item, index) => {
        // Check if we need a new page
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        // Evidence number and insight
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        const insightLines = doc.splitTextToSize(
          `${index + 1}. ${item.insight}`,
          160
        );
        
        for (const line of insightLines) {
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(line, 20, yPosition);
          yPosition += 6;
        }

        // Quote
        doc.setFontSize(9);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(100, 100, 100);
        const quoteLines = doc.splitTextToSize(`"${item.quote}"`, 155);
        
        for (const line of quoteLines) {
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(line, 25, yPosition);
          yPosition += 5;
        }

        // Sentiment
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(`Sentiment: ${item.sentiment}`, 25, yPosition);
        yPosition += 10;

        doc.setTextColor(0, 0, 0);
      });
    }

    // 5. Add page numbers
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    logger.info('PDF generation completed', { pages: pageCount });

    // Convert to buffer
    const pdfOutput = doc.output('arraybuffer');
    return Buffer.from(pdfOutput);
  }

  /**
   * Truncate text to specified length
   */
  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength - 3) + '...';
  }
}
