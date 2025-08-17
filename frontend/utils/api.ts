import axios, { AxiosResponse, AxiosError } from 'axios';
import { toast } from 'react-hot-toast';
import { 
  ApiResponse, 
  GenerateResumeRequest, 
  GenerateResumeResponse,
  ParseResumeResponse,
  FetchPortfolioRequest,
  FetchPortfolioResponse,
  ExportRequest,
  ExportResponse
} from '@/types/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('auth_token');
      // You might want to redirect to login page here
    } else if (error.response?.status === 429) {
      toast.error('Too many requests. Please try again later.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    }
    
    return Promise.reject(error);
  }
);

// API functions
export const apiClient = {
  // Health check
  async healthCheck(): Promise<ApiResponse> {
    const response = await api.get('/api/health');
    return response.data;
  },

  // Resume generation
  async generateResume(data: GenerateResumeRequest): Promise<GenerateResumeResponse> {
    const response = await api.post('/api/resume/generate', data);
    return response.data;
  },

  // Get resume suggestions
  async getResumeSuggestions(userData: any, jobDescription: string): Promise<ApiResponse<{ suggestions: string[] }>> {
    const response = await api.post('/api/resume/suggestions', {
      userData,
      jobDescription,
    });
    return response.data;
  },

  // Analyze job description
  async analyzeJobDescription(jobDescription: string): Promise<ApiResponse> {
    const response = await api.post('/api/resume/analyze-job', {
      jobDescription,
    });
    return response.data;
  },

  // File upload and parsing
  async parseResume(file: File): Promise<ParseResumeResponse> {
    const formData = new FormData();
    formData.append('resume', file);
    
    const response = await api.post('/api/upload/parse', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Portfolio fetching
  async fetchPortfolio(data: FetchPortfolioRequest): Promise<FetchPortfolioResponse> {
    const response = await api.post('/api/portfolio/fetch', data);
    return response.data;
  },

  // Validate portfolio URL
  async validatePortfolioUrl(url: string): Promise<ApiResponse> {
    const response = await api.post('/api/portfolio/validate', { url });
    return response.data;
  },

  // Get supported portfolio types
  async getSupportedPortfolioTypes(): Promise<ApiResponse> {
    const response = await api.get('/api/portfolio/supported-types');
    return response.data;
  },

  // Export functions
  async exportToPDF(data: Omit<ExportRequest, 'format'>): Promise<ExportResponse> {
    const response = await api.post('/api/export/pdf', data);
    return response.data;
  },

  async exportToDOCX(data: Omit<ExportRequest, 'format'>): Promise<ExportResponse> {
    const response = await api.post('/api/export/docx', data);
    return response.data;
  },

  async exportToJSON(data: Omit<ExportRequest, 'format'>): Promise<ExportResponse> {
    const response = await api.post('/api/export/json', data);
    return response.data;
  },

  async exportToHTML(data: Omit<ExportRequest, 'format'>): Promise<ExportResponse> {
    const response = await api.post('/api/export/html', data);
    return response.data;
  },

  // Get available templates
  async getTemplates(): Promise<ApiResponse> {
    const response = await api.get('/api/export/templates');
    return response.data;
  },

  // Resume CRUD operations
  async saveResume(resumeData: any): Promise<ApiResponse> {
    const response = await api.post('/api/resume/save', resumeData);
    return response.data;
  },

  async getResume(id: string): Promise<ApiResponse> {
    const response = await api.get(`/api/resume/${id}`);
    return response.data;
  },

  async listResumes(page = 1, limit = 10): Promise<ApiResponse> {
    const response = await api.get('/api/resume', {
      params: { page, limit },
    });
    return response.data;
  },

  async deleteResume(id: string): Promise<ApiResponse> {
    const response = await api.delete(`/api/resume/${id}`);
    return response.data;
  },
};

// Utility functions
export const handleApiError = (error: any): string => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  } else if (error.message) {
    return error.message;
  } else {
    return 'An unexpected error occurred';
  }
};

export const downloadFile = async (url: string, filename: string): Promise<void> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    
    // Create download link
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    console.error('Download failed:', error);
    toast.error('Failed to download file');
  }
};

// File validation utilities
export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

export const validateFileSize = (file: File, maxSizeInMB: number): boolean => {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// URL validation
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const detectPortfolioType = (url: string): 'github' | 'linkedin' | 'website' => {
  if (url.includes('github.com')) return 'github';
  if (url.includes('linkedin.com')) return 'linkedin';
  return 'website';
};

export default api;
