// ============================================
// Export API Route
// ============================================

import { NextResponse } from 'next/server';
import { ExportService } from '@/src/services/export.service';
import { exportRequestSchema } from '@/src/validators/export.validator';
import { handleError } from '@/src/utils/error-handler';
import { logger } from '@/src/utils/logger';

const exportService = new ExportService();

export async function POST(request: Request) {
  try {
    // 1. Parse and validate request
    const body = await request.json();
    const validated = exportRequestSchema.parse(body);

    logger.info('Received export request', {
      videoTitle: validated.videoTitle,
      evidenceCount: validated.analysis.evidence.length,
    });

    // 2. Generate PDF
    const pdfBuffer = await exportService.generatePDF({
      videoTitle: validated.videoTitle,
      videoUrl: validated.videoUrl,
      analysis: validated.analysis,
      metadata: {
        exportDate: new Date().toISOString(),
        commentsCount: validated.commentsCount,
      },
    });

    // 3. Return PDF as response
    const filename = `analysis-report-${Date.now()}.pdf`;

    // Convert Buffer to Uint8Array for NextResponse
    const uint8Array = new Uint8Array(pdfBuffer);

    return new NextResponse(uint8Array, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
