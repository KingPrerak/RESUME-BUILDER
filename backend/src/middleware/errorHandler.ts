import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiResponse, HttpStatus, ERROR_CODES } from '../../../shared/types/api';

export interface CustomError extends Error {
  statusCode?: number;
  code?: string;
  details?: any;
}

export const errorHandler = (
  error: CustomError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR;
  let message = error.message || 'Internal Server Error';
  let code = error.code || ERROR_CODES.INTERNAL_SERVER_ERROR;
  let details = error.details;

  // Handle specific error types
  if (error instanceof ZodError) {
    statusCode = HttpStatus.BAD_REQUEST;
    code = ERROR_CODES.VALIDATION_ERROR;
    message = 'Validation failed';
    details = error.errors.map(err => ({
      field: err.path.join('.'),
      message: err.message,
      value: (err as any).input,
    }));
  }

  // Handle MongoDB errors
  if (error.name === 'ValidationError') {
    statusCode = HttpStatus.BAD_REQUEST;
    code = ERROR_CODES.VALIDATION_ERROR;
    message = 'Database validation failed';
    details = Object.values((error as any).errors).map((err: any) => ({
      field: err.path,
      message: err.message,
      value: err.value,
    }));
  }

  if (error.name === 'CastError') {
    statusCode = HttpStatus.BAD_REQUEST;
    code = ERROR_CODES.VALIDATION_ERROR;
    message = 'Invalid ID format';
  }

  if ((error as any).code === 11000) {
    statusCode = HttpStatus.CONFLICT;
    code = ERROR_CODES.VALIDATION_ERROR;
    message = 'Duplicate field value';
    const field = Object.keys((error as any).keyValue)[0];
    details = { field, message: `${field} already exists` };
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    statusCode = HttpStatus.UNAUTHORIZED;
    code = ERROR_CODES.AUTHENTICATION_ERROR;
    message = 'Invalid token';
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = HttpStatus.UNAUTHORIZED;
    code = ERROR_CODES.AUTHENTICATION_ERROR;
    message = 'Token expired';
  }

  // Handle Multer errors
  if (error.name === 'MulterError') {
    statusCode = HttpStatus.BAD_REQUEST;
    if ((error as any).code === 'LIMIT_FILE_SIZE') {
      code = ERROR_CODES.FILE_TOO_LARGE;
      message = 'File too large';
    } else if ((error as any).code === 'LIMIT_FILE_COUNT') {
      code = ERROR_CODES.VALIDATION_ERROR;
      message = 'Too many files';
    } else {
      code = ERROR_CODES.VALIDATION_ERROR;
      message = 'File upload error';
    }
  }

  // Log error (exclude validation errors from error logs)
  if (statusCode >= 500) {
    console.error('Server Error:', {
      message: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString(),
    });
  } else if (process.env['NODE_ENV'] === 'development') {
    console.warn('Client Error:', {
      message: error.message,
      url: req.url,
      method: req.method,
      statusCode,
      code,
    });
  }

  // Send error response
  const response: ApiResponse = {
    success: false,
    error: message,
    ...(details && { details }),
    timestamp: new Date().toISOString(),
  };

  // Don't expose internal errors in production
  if (process.env['NODE_ENV'] === 'production' && statusCode >= 500) {
    response.error = 'Internal Server Error';
    delete (response as any).details;
  }

  res.status(statusCode).json(response);
};

// Create custom error classes
export class ValidationError extends Error {
  statusCode = HttpStatus.BAD_REQUEST;
  code = ERROR_CODES.VALIDATION_ERROR;
  
  constructor(message: string, public details?: any) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends Error {
  statusCode = HttpStatus.UNAUTHORIZED;
  code = ERROR_CODES.AUTHENTICATION_ERROR;
  
  constructor(message: string = 'Authentication required') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Error {
  statusCode = HttpStatus.FORBIDDEN;
  code = ERROR_CODES.AUTHORIZATION_ERROR;
  
  constructor(message: string = 'Insufficient permissions') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends Error {
  statusCode = HttpStatus.NOT_FOUND;
  code = ERROR_CODES.NOT_FOUND;
  
  constructor(message: string = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends Error {
  statusCode = HttpStatus.TOO_MANY_REQUESTS;
  code = ERROR_CODES.RATE_LIMIT_EXCEEDED;
  
  constructor(message: string = 'Rate limit exceeded') {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class ExternalServiceError extends Error {
  statusCode = HttpStatus.SERVICE_UNAVAILABLE;
  code = ERROR_CODES.EXTERNAL_SERVICE_ERROR;
  
  constructor(message: string, public service?: string) {
    super(message);
    this.name = 'ExternalServiceError';
  }
}
