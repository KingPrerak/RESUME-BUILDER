// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  field?: string;
}

export interface ValidationError extends ApiError {
  field: string;
  value?: any;
}

// HTTP Status Codes
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  SERVICE_UNAVAILABLE = 503,
}

// Request/Response Interfaces for specific endpoints
export interface HealthCheckResponse extends ApiResponse {
  data: {
    status: 'healthy' | 'unhealthy';
    timestamp: string;
    uptime: number;
    version: string;
    environment: string;
  };
}

export interface FileUploadResponse extends ApiResponse {
  data: {
    filename: string;
    originalName: string;
    size: number;
    mimetype: string;
    uploadedAt: string;
  };
}

// Rate Limiting
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// Logging
export interface LogEntry {
  level: 'error' | 'warn' | 'info' | 'debug';
  message: string;
  timestamp: string;
  metadata?: Record<string, any>;
  requestId?: string;
  userId?: string;
}

// Session Management
export interface SessionData {
  id: string;
  userId?: string;
  createdAt: string;
  expiresAt: string;
  data: Record<string, any>;
}

// WebSocket Events
export interface WebSocketEvent {
  type: string;
  payload: any;
  timestamp: string;
  id: string;
}

export interface ResumeGenerationProgress extends WebSocketEvent {
  type: 'resume_generation_progress';
  payload: {
    step: string;
    progress: number;
    message: string;
    estimatedTimeRemaining?: number;
  };
}

// Export/Import Types
export interface ExportOptions {
  format: 'pdf' | 'docx' | 'json' | 'html';
  template?: string;
  includeMetadata?: boolean;
  watermark?: boolean;
  quality?: 'low' | 'medium' | 'high';
}

export interface ImportOptions {
  parseImages?: boolean;
  extractTables?: boolean;
  preserveFormatting?: boolean;
}

// Analytics Types
export interface AnalyticsEvent {
  event: string;
  properties: Record<string, any>;
  timestamp: string;
  sessionId: string;
  userId?: string;
}

export interface UsageMetrics {
  resumesGenerated: number;
  filesUploaded: number;
  exportsCreated: number;
  apiCalls: number;
  activeUsers: number;
  period: 'hour' | 'day' | 'week' | 'month';
  timestamp: string;
}

// Feature Flags
export interface FeatureFlag {
  name: string;
  enabled: boolean;
  description?: string;
  rolloutPercentage?: number;
  conditions?: Record<string, any>;
}

export interface FeatureFlagsResponse extends ApiResponse {
  data: Record<string, FeatureFlag>;
}

// Configuration Types
export interface AppConfig {
  maxFileSize: number;
  allowedFileTypes: string[];
  rateLimits: {
    windowMs: number;
    maxRequests: number;
  };
  features: Record<string, boolean>;
  ai: {
    model: string;
    maxTokens: number;
    temperature: number;
  };
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type OptionalFields<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Type Guards
export const isApiResponse = <T>(obj: any): obj is ApiResponse<T> => {
  return typeof obj === 'object' && obj !== null && typeof obj.success === 'boolean';
};

export const isApiError = (obj: any): obj is ApiError => {
  return typeof obj === 'object' && obj !== null && 
         typeof obj.code === 'string' && typeof obj.message === 'string';
};

export const isValidationError = (obj: any): obj is ValidationError => {
  return isApiError(obj) && typeof obj.field === 'string';
};

// Constants
export const API_ENDPOINTS = {
  HEALTH: '/api/health',
  RESUME: {
    GENERATE: '/api/resume/generate',
    SAVE: '/api/resume/save',
    GET: '/api/resume/:id',
    LIST: '/api/resume',
    DELETE: '/api/resume/:id',
  },
  UPLOAD: {
    PARSE: '/api/upload/parse',
    FILE: '/api/upload/file',
  },
  PORTFOLIO: {
    FETCH: '/api/portfolio/fetch',
    VALIDATE: '/api/portfolio/validate',
  },
  EXPORT: {
    PDF: '/api/export/pdf',
    DOCX: '/api/export/docx',
    JSON: '/api/export/json',
    HTML: '/api/export/html',
  },
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REGISTER: '/api/auth/register',
    REFRESH: '/api/auth/refresh',
  },
} as const;

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  AI_SERVICE_ERROR: 'AI_SERVICE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];
