import type { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { HttpError } from './avatarUpload.js';

// Express 5 automatically forwards rejected promises from async handlers here
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'Validation failed.',
      issues: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5MB limit.'
        : err.message;
    res.status(400).json({
      error: 'Bad Request',
      message,
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: err.statusCode === 400 ? 'Bad Request' : 'Error',
      message: err.message,
    });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'Internal server error.';
  res.status(500).json({
    error: 'Internal Server Error',
    message,
  });
}
