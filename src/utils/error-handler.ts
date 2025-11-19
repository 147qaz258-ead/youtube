// ============================================
// Error Handler Utilities
// ============================================

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError } from './errors';
import type { ApiErrorResponse, ApiSuccessResponse } from '@/src/types';

// Import logger dynamically to avoid circular dependencies
const getLogger = () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { logger } = require('./logger');
  return logger;
};

/**
 * Handle errors and return appropriate API response
 */
export function handleError(error: unknown): NextResponse<ApiErrorResponse> {
  // Log the error
  const logger = getLogger();
  logger.error('Request failed', { error });

  // Handle known AppError
  if (error instanceof AppError) {
    return errorResponse(error.message, error.code, error.statusCode, error.details);
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return errorResponse(
      'Validation failed',
      'VALIDATION_ERROR',
      400,
      error.issues
    );
  }

  // Handle unknown errors
  return errorResponse(
    'Internal server error',
    'INTERNAL_ERROR',
    500
  );
}

/**
 * Create error response
 */
export function errorResponse(
  message: string,
  code: string,
  status: number,
  details?: unknown
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error: { message, code, details },
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}

/**
 * Create success response
 */
export function successResponse<T>(
  data: T,
  status = 200
): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}
