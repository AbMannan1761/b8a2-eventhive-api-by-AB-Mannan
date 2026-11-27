import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError, ErrorDetail } from '../utils/AppError';

interface PgError extends Error {
  code?: string;
}

const formatZodErrors = (error: ZodError): ErrorDetail[] => {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message,
  }));
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof AppError) {
    const payload: {
      success: false;
      message: string;
      errors?: ErrorDetail[];
    } = {
      success: false,
      message: err.message,
    };
    if (err.errors && err.errors.length > 0) {
      payload.errors = err.errors;
    }
    return res.status(err.statusCode).json(payload);
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: formatZodErrors(err),
    });
  }

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
    });
  }

  const pgErr = err as PgError;
  if (pgErr && typeof pgErr.code === 'string') {
    if (pgErr.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Resource already exists',
      });
    }
    if (pgErr.code === '22P02' || pgErr.code === '23514' || pgErr.code === '23503') {
      return res.status(400).json({
        success: false,
        message: 'Invalid input data',
      });
    }
  }

  return res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  });
};
