import { z } from 'zod';

// Contact Information Schema
export const ContactSchema = z.object({
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  linkedin: z.string().url().optional().or(z.literal('')),
  github: z.string().url().optional().or(z.literal('')),
  portfolio: z.string().url().optional().or(z.literal('')),
});

// Experience Schema
export const ExperienceSchema = z.object({
  id: z.string().optional(),
  company: z.string().min(1, 'Company name is required'),
  position: z.string().min(1, 'Position is required'),
  location: z.string().optional().or(z.literal('')),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().or(z.literal('')),
  current: z.boolean().optional(),
  description: z.string().optional().or(z.literal('')),
  achievements: z.array(z.string()).optional(),
});

// Education Schema
export const EducationSchema = z.object({
  id: z.string().optional(),
  institution: z.string().min(1, 'Institution name is required'),
  degree: z.string().min(1, 'Degree is required'),
  field: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
  gpa: z.string().optional().or(z.literal('')),
  honors: z.string().optional().or(z.literal('')),
});

// Skills Schema
export const SkillSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Skill name is required'),
  category: z.string().optional().or(z.literal('')),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']).optional(),
});

// Project Schema
export const ProjectSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional().or(z.literal('')),
  technologies: z.array(z.string()).optional(),
  url: z.string().url().optional().or(z.literal('')),
  github: z.string().url().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
});

// Certification Schema
export const CertificationSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Certification name is required'),
  issuer: z.string().min(1, 'Issuer is required'),
  date: z.string().optional().or(z.literal('')),
  expiryDate: z.string().optional().or(z.literal('')),
  credentialId: z.string().optional().or(z.literal('')),
  url: z.string().url().optional().or(z.literal('')),
});

// Language Schema
export const LanguageSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Language name is required'),
  proficiency: z.enum(['Basic', 'Conversational', 'Fluent', 'Native']).optional(),
});

// Main Resume Schema
export const ResumeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  contact: ContactSchema,
  summary: z.string().optional().or(z.literal('')),
  skills: z.array(SkillSchema).optional(),
  experience: z.array(ExperienceSchema).optional(),
  education: z.array(EducationSchema).optional(),
  projects: z.array(ProjectSchema).optional(),
  certifications: z.array(CertificationSchema).optional(),
  languages: z.array(LanguageSchema).optional(),
  interests: z.array(z.string()).optional(),
});

// TypeScript interfaces derived from Zod schemas
export type Contact = z.infer<typeof ContactSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type Language = z.infer<typeof LanguageSchema>;
export type Resume = z.infer<typeof ResumeSchema>;

// Form validation schemas
export const PersonalInfoSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  contact: ContactSchema,
  summary: z.string().optional().or(z.literal('')),
});

export const ExperienceFormSchema = z.object({
  experience: z.array(ExperienceSchema).min(1, 'At least one experience entry is required'),
});

export const EducationFormSchema = z.object({
  education: z.array(EducationSchema).min(1, 'At least one education entry is required'),
});

export const SkillsFormSchema = z.object({
  skills: z.array(SkillSchema).min(1, 'At least one skill is required'),
});

export const ProjectsFormSchema = z.object({
  projects: z.array(ProjectSchema).optional(),
});

export const CertificationsFormSchema = z.object({
  certifications: z.array(CertificationSchema).optional(),
});

// Validation functions
export const validateResumeData = (data: unknown): Resume => {
  return ResumeSchema.parse(data);
};

export const validatePartialResumeData = (data: unknown): Partial<Resume> => {
  return ResumeSchema.partial().parse(data);
};

// Form step types
export type FormStep = 'personal' | 'contact' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certifications' | 'review';

// Input Mode Types
export type InputMode = 'manual' | 'upload' | 'portfolio';

// Utility Functions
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

export const getResumeCompletionPercentage = (resume: Partial<Resume>): number => {
  const fields = [
    resume.name,
    resume.contact?.email,
    resume.summary,
    resume.experience?.length,
    resume.education?.length,
    resume.skills?.length,
  ];
  
  const completedFields = fields.filter(field => 
    field !== undefined && field !== '' && field !== 0
  ).length;
  
  return Math.round((completedFields / fields.length) * 100);
};


