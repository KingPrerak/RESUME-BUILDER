import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from './errorHandler';

export interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export const validateRequest = (schemas: ValidationSchemas) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Validate request body
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }

      // Validate query parameters
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }

      // Validate route parameters
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          value: err.input,
        }));
        
        next(new ValidationError('Validation failed', validationErrors));
      } else {
        next(error);
      }
    }
  };
};

// Common validation schemas
import { z } from 'zod';

export const commonSchemas = {
  // MongoDB ObjectId validation
  objectId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format'),
  
  // Pagination
  pagination: z.object({
    page: z.string().transform(val => parseInt(val, 10)).pipe(z.number().min(1)).optional(),
    limit: z.string().transform(val => parseInt(val, 10)).pipe(z.number().min(1).max(100)).optional(),
    sort: z.string().optional(),
    order: z.enum(['asc', 'desc']).optional(),
  }),
  
  // File upload
  fileUpload: z.object({
    filename: z.string().min(1),
    mimetype: z.string().min(1),
    size: z.number().min(1),
  }),
  
  // URL validation
  url: z.string().url('Invalid URL format'),
  
  // Email validation
  email: z.string().email('Invalid email format'),
  
  // Phone validation
  phone: z.string().regex(/^\+?[\d\s\-\(\)]+$/, 'Invalid phone number format'),
  
  // Date validation
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  
  // UUID validation
  uuid: z.string().uuid('Invalid UUID format'),
};

// Middleware for file validation
export const validateFile = (
  allowedTypes: string[],
  maxSize: number = 10 * 1024 * 1024 // 10MB default
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.file) {
      return next(new ValidationError('No file uploaded'));
    }

    // Check file type
    if (!allowedTypes.includes(req.file.mimetype)) {
      return next(new ValidationError(
        `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`,
        { allowedTypes, receivedType: req.file.mimetype }
      ));
    }

    // Check file size
    if (req.file.size > maxSize) {
      return next(new ValidationError(
        `File too large. Maximum size: ${maxSize} bytes`,
        { maxSize, receivedSize: req.file.size }
      ));
    }

    next();
  };
};

// Middleware for multiple files validation
export const validateFiles = (
  allowedTypes: string[],
  maxSize: number = 10 * 1024 * 1024,
  maxCount: number = 5
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return next(new ValidationError('No files uploaded'));
    }

    // Check file count
    if (req.files.length > maxCount) {
      return next(new ValidationError(
        `Too many files. Maximum count: ${maxCount}`,
        { maxCount, receivedCount: req.files.length }
      ));
    }

    // Validate each file
    for (const file of req.files) {
      // Check file type
      if (!allowedTypes.includes(file.mimetype)) {
        return next(new ValidationError(
          `Invalid file type: ${file.originalname}. Allowed types: ${allowedTypes.join(', ')}`,
          { allowedTypes, receivedType: file.mimetype, filename: file.originalname }
        ));
      }

      // Check file size
      if (file.size > maxSize) {
        return next(new ValidationError(
          `File too large: ${file.originalname}. Maximum size: ${maxSize} bytes`,
          { maxSize, receivedSize: file.size, filename: file.originalname }
        ));
      }
    }

    next();
  };
};
