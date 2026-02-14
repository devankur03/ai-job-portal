import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors';
import { sendError } from '../utils/response';
import { isProduction } from '../config';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof ValidationError) {
    return sendError(
      res,
      err.message,
      err.statusCode,
      err.code,
      err.errors
    );
  }

  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.code);
  }

  console.error('Unhandled error:', err);

  const message = isProduction ? 'Internal Server Error' : err.message;
  return sendError(res, message, 500, 'INTERNAL_SERVER_ERROR');
}

export function notFoundHandler(
  req: Request,
  res: Response,
  _next: NextFunction
): Response {
  return sendError(
    res,
    `Route ${req.method} ${req.path} not found`,
    404,
    'NOT_FOUND'
  );
}
