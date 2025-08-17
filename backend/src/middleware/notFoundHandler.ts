import { Request, Response, NextFunction } from 'express';
import { ApiResponse, HttpStatus, ERROR_CODES } from '../../../shared/types/api';

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const response: ApiResponse = {
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found`,
    timestamp: new Date().toISOString(),
  };

  res.status(HttpStatus.NOT_FOUND).json(response);
};
