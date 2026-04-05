import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { config } from '../config/env';

/**
 * Global error handling middleware.
 * Handles operational errors (AppError), Zod validation errors,
 * Prisma errors, and unknown errors.
 */
export const globalErrorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(400).json({
      status: 'fail',
      message: 'Validation failed. Please check the request body.',
      errors,
    });
    return;
  }

  // Handle known operational errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: err.statusCode < 500 ? 'fail' : 'error',
      message: err.message,
    });
    return;
  }

  // Handle Prisma unique constraint errors
  if ((err as { code?: string }).code === 'P2002') {
    res.status(409).json({
      status: 'fail',
      message: 'A record with this value already exists.',
    });
    return;
  }

  // Prisma record not found
  if ((err as { code?: string }).code === 'P2025') {
    res.status(404).json({
      status: 'fail',
      message: 'The requested resource was not found.',
    });
    return;
  }

  // Unknown/programming errors — hide details in production
  console.error('UNHANDLED ERROR:', err);
  res.status(500).json({
    status: 'error',
    message: 'An unexpected internal server error occurred.',
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
};
