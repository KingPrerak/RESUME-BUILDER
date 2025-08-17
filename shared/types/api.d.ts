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
export declare enum HttpStatus {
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
    SERVICE_UNAVAILABLE = 503
}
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
export interface RateLimitInfo {
    limit: number;
    remaining: number;
    reset: number;
    retryAfter?: number;
}
export interface LogEntry {
    level: 'error' | 'warn' | 'info' | 'debug';
    message: string;
    timestamp: string;
    metadata?: Record<string, any>;
    requestId?: string;
    userId?: string;
}
export interface SessionData {
    id: string;
    userId?: string;
    createdAt: string;
    expiresAt: string;
    data: Record<string, any>;
}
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
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type OptionalFields<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export declare const isApiResponse: <T>(obj: any) => obj is ApiResponse<T>;
export declare const isApiError: (obj: any) => obj is ApiError;
export declare const isValidationError: (obj: any) => obj is ValidationError;
export declare const API_ENDPOINTS: {
    readonly HEALTH: "/api/health";
    readonly RESUME: {
        readonly GENERATE: "/api/resume/generate";
        readonly SAVE: "/api/resume/save";
        readonly GET: "/api/resume/:id";
        readonly LIST: "/api/resume";
        readonly DELETE: "/api/resume/:id";
    };
    readonly UPLOAD: {
        readonly PARSE: "/api/upload/parse";
        readonly FILE: "/api/upload/file";
    };
    readonly PORTFOLIO: {
        readonly FETCH: "/api/portfolio/fetch";
        readonly VALIDATE: "/api/portfolio/validate";
    };
    readonly EXPORT: {
        readonly PDF: "/api/export/pdf";
        readonly DOCX: "/api/export/docx";
        readonly JSON: "/api/export/json";
        readonly HTML: "/api/export/html";
    };
    readonly AUTH: {
        readonly LOGIN: "/api/auth/login";
        readonly LOGOUT: "/api/auth/logout";
        readonly REGISTER: "/api/auth/register";
        readonly REFRESH: "/api/auth/refresh";
    };
};
export declare const ERROR_CODES: {
    readonly VALIDATION_ERROR: "VALIDATION_ERROR";
    readonly AUTHENTICATION_ERROR: "AUTHENTICATION_ERROR";
    readonly AUTHORIZATION_ERROR: "AUTHORIZATION_ERROR";
    readonly NOT_FOUND: "NOT_FOUND";
    readonly RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED";
    readonly FILE_TOO_LARGE: "FILE_TOO_LARGE";
    readonly INVALID_FILE_TYPE: "INVALID_FILE_TYPE";
    readonly AI_SERVICE_ERROR: "AI_SERVICE_ERROR";
    readonly DATABASE_ERROR: "DATABASE_ERROR";
    readonly EXTERNAL_SERVICE_ERROR: "EXTERNAL_SERVICE_ERROR";
    readonly INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR";
};
export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];
//# sourceMappingURL=api.d.ts.map