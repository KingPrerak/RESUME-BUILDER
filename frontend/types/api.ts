import { Resume } from './resumeSchema';

// Base API Response
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp?: string;
}

// Health Check Response
export interface HealthCheckResponse extends ApiResponse {
  data: {
    status: 'healthy' | 'unhealthy';
    timestamp: string;
    uptime: number;
    version: string;
    environment: string;
  };
  metrics?: {
    responseTime: string;
    memory: {
      used: number;
      total: number;
      external: number;
    };
    database: {
      connected: boolean;
    };
  };
}

// Resume Generation
export interface GenerateResumeRequest {
  userData: Resume;
  jobDescription: string;
  preferences?: {
    template?: string;
    colorScheme?: string;
    includePhoto?: boolean;
  };
}

export interface GenerateResumeResponse extends ApiResponse {
  data: {
    id: string;
    resumeJSON: Resume;
    resumeHTML: string;
    optimizationNotes: string[];
  };
}

// File Upload & Parsing
export interface ParseResumeResponse extends ApiResponse {
  data: {
    filename: string;
    originalName: string;
    size: number;
    mimetype: string;
    uploadedAt: string;
    parsedText: string;
    metadata: {
      filename: string;
      fileType: string;
      fileSize: number;
      pageCount?: number;
    };
    resumeData: Partial<Resume>;
    validation: {
      isValid: boolean;
      errors: string[];
      completionPercentage: number;
    };
  };
}

// Portfolio Fetching
export interface FetchPortfolioRequest {
  url: string;
  type: 'github' | 'linkedin' | 'website';
}

export interface FetchPortfolioResponse extends ApiResponse {
  data: {
    url: string;
    type: 'github' | 'linkedin' | 'website';
    extractedData: Partial<Resume>;
    metadata: {
      title?: string;
      description?: string;
      lastUpdated?: string;
      profileImage?: string;
      isPublic: boolean;
      scrapedAt: string;
    };
  };
}

// Export
export interface ExportRequest {
  resumeData: Resume;
  format: 'pdf' | 'docx' | 'json' | 'html';
  template?: string;
  options?: {
    includeMetadata?: boolean;
    watermark?: boolean;
    quality?: 'low' | 'medium' | 'high';
  };
}

export interface ExportResponse extends ApiResponse {
  data: {
    downloadUrl?: string;
    filename: string;
    format: string;
    generatedAt: string;
    content?: string; // For JSON and HTML exports
  };
}

// Pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginationResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Error Types
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

// Resume CRUD
export interface ResumeListResponse extends ApiResponse {
  data: Resume[];
  pagination: PaginationResponse;
}

export interface ResumeResponse extends ApiResponse {
  data: Resume & {
    id: string;
    createdAt: string;
    updatedAt: string;
    metadata: {
      generatedFrom: 'manual' | 'upload' | 'portfolio';
      originalFilename?: string;
      jobDescription?: string;
      aiOptimized: boolean;
      lastExported?: string;
      exportCount: number;
    };
  };
}

// Template Types
export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  preview: string;
}

export interface TemplatesResponse extends ApiResponse {
  data: {
    templates: Template[];
  };
}

// Job Analysis
export interface JobAnalysisResponse extends ApiResponse {
  data: {
    requiredSkills: string[];
    preferredSkills: string[];
    keyResponsibilities: string[];
    experienceLevel: string;
    industry: string;
  };
}

// Suggestions
export interface SuggestionsResponse extends ApiResponse {
  data: {
    suggestions: string[];
  };
}
