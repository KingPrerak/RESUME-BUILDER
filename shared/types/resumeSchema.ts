import { z } from 'zod';

// Contact Information Schema
export const ContactSchema = z.object({
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  location: z.string().optional(),
  linkedin: z.string().url('Invalid LinkedIn URL').optional(),
  github: z.string().url('Invalid GitHub URL').optional(),
  portfolio: z.string().url('Invalid portfolio URL').optional(),
});

// Experience Schema
export const ExperienceSchema = z.object({
  company: z.string().min(1, 'Company name is required'),
  role: z.string().min(1, 'Role is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  achievements: z.array(z.string()).min(1, 'At least one achievement is required'),
  location: z.string().optional(),
  isCurrentRole: z.boolean().optional(),
});

// Education Schema
export const EducationSchema = z.object({
  institution: z.string().min(1, 'Institution name is required'),
  degree: z.string().min(1, 'Degree is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  gpa: z.string().optional(),
  location: z.string().optional(),
  honors: z.array(z.string()).optional(),
});

// Project Schema
export const ProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().min(1, 'Project description is required'),
  link: z.string().url('Invalid project URL').optional(),
  techStack: z.array(z.string()).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  achievements: z.array(z.string()).optional(),
});

// Certification Schema
export const CertificationSchema = z.object({
  name: z.string().min(1, 'Certification name is required'),
  issuer: z.string().min(1, 'Issuer is required'),
  issueDate: z.string().min(1, 'Issue date is required'),
  expiryDate: z.string().optional(),
  credentialId: z.string().optional(),
  credentialUrl: z.string().url('Invalid credential URL').optional(),
});

// Main Resume Schema
export const ResumeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  contact: ContactSchema,
  summary: z.string().min(50, 'Summary must be at least 50 characters'),
  skills: z.array(z.string()).min(1, 'At least one skill is required'),
  experience: z.array(ExperienceSchema).min(1, 'At least one experience is required'),
  education: z.array(EducationSchema).min(1, 'At least one education entry is required'),
  projects: z.array(ProjectSchema).optional(),
  certifications: z.array(CertificationSchema).optional(),
  languages: z.array(z.string()).optional(),
  interests: z.array(z.string()).optional(),
});

// TypeScript interfaces derived from Zod schemas
export type Contact = z.infer<typeof ContactSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type Resume = z.infer<typeof ResumeSchema>;

// API Request/Response Types
export interface GenerateResumeRequest {
  userData: Resume;
  jobDescription: string;
  preferences?: {
    template?: string;
    colorScheme?: string;
    includePhoto?: boolean;
  };
}

export interface GenerateResumeResponse {
  success: boolean;
  data?: {
    resumeJSON: Resume;
    resumeHTML: string;
    optimizationNotes?: string[];
  };
  error?: string;
}

export interface ParseResumeRequest {
  file: File;
}

export interface ParseResumeResponse {
  success: boolean;
  data?: Resume;
  error?: string;
}

export interface FetchPortfolioRequest {
  url: string;
  type: 'github' | 'linkedin' | 'website';
}

export interface FetchPortfolioResponse {
  success: boolean;
  data?: Partial<Resume>;
  error?: string;
}

export interface ExportRequest {
  resumeData: Resume;
  format: 'pdf' | 'docx' | 'json';
  template?: string;
}

export interface ExportResponse {
  success: boolean;
  data?: {
    downloadUrl: string;
    filename: string;
  };
  error?: string;
}

// Form Step Types for Multi-step Wizard
export type FormStep = 
  | 'personal'
  | 'contact'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'review';

export interface FormState {
  currentStep: FormStep;
  completedSteps: FormStep[];
  data: Partial<Resume>;
  errors: Record<string, string>;
}

// Input Mode Types
export type InputMode = 'manual' | 'upload' | 'portfolio';

// Helper function to create empty resume
export const createEmptyResume = (): Partial<Resume> => ({
  name: '',
  contact: {
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
  },
  summary: '',
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
  languages: [],
  interests: [],
});

// Helper function to calculate completion percentage
export const getResumeCompletionPercentage = (resumeData: Partial<Resume>): number => {
  const requiredFields = [
    'name',
    'contact.email',
    'contact.phone',
    'summary',
    'skills',
    'experience',
    'education',
  ];

  let completedFields = 0;

  if (resumeData.name?.trim()) completedFields++;
  if (resumeData.contact?.email?.trim()) completedFields++;
  if (resumeData.contact?.phone?.trim()) completedFields++;
  if (resumeData.summary?.trim()) completedFields++;
  if (resumeData.skills?.length) completedFields++;
  if (resumeData.experience?.length) completedFields++;
  if (resumeData.education?.length) completedFields++;

  return Math.round((completedFields / requiredFields.length) * 100);
};

// Template Types
export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  preview: string;
  category: 'modern' | 'classic' | 'creative' | 'minimal';
}

// User Session Types
export interface UserSession {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  resumeData?: Resume;
  generatedResumes: {
    id: string;
    jobDescription: string;
    resumeHTML: string;
    createdAt: Date;
  }[];
}

// Validation Helpers
export const validateResumeData = (data: unknown): { success: boolean; data?: Resume; errors?: string[] } => {
  try {
    const validatedData = ResumeSchema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      return { success: false, errors };
    }
    return { success: false, errors: ['Unknown validation error'] };
  }
};

export const validatePartialResumeData = (data: unknown): { success: boolean; data?: Partial<Resume>; errors?: string[] } => {
  try {
    const partialSchema = ResumeSchema.partial();
    const validatedData = partialSchema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      return { success: false, errors };
    }
    return { success: false, errors: ['Unknown validation error'] };
  }
};

// Utility Functions

export const isResumeComplete = (resume: Partial<Resume>): resume is Resume => {
  const result = ResumeSchema.safeParse(resume);
  return result.success;
};

export const getResumeCompletionPercentage = (resume: Partial<Resume>): number => {
  const requiredFields = [
    'name',
    'contact.email',
    'contact.phone',
    'summary',
    'skills',
    'experience',
    'education'
  ];

  let completedFields = 0;

  if (resume.name?.trim()) completedFields++;
  if (resume.contact?.email?.trim()) completedFields++;
  if (resume.contact?.phone?.trim()) completedFields++;
  if (resume.summary?.trim()) completedFields++;
  if (resume.skills?.length) completedFields++;
  if (resume.experience?.length) completedFields++;
  if (resume.education?.length) completedFields++;

  return Math.round((completedFields / requiredFields.length) * 100);
};

export default ResumeSchema;
