import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Resume, FormStep, createEmptyResume, getResumeCompletionPercentage } from '@/types/resumeSchema';

interface ResumeState {
  // Form data
  resumeData: Partial<Resume>;
  
  // Form state
  currentStep: FormStep;
  completedSteps: FormStep[];
  
  // UI state
  isLoading: boolean;
  error: string | null;
  
  // Job description
  jobDescription: string;
  
  // Generated resume
  generatedResume: {
    resumeJSON?: Resume;
    resumeHTML?: string;
    optimizationNotes?: string[];
  } | null;
  
  // Actions
  updateResumeData: (data: Partial<Resume>) => void;
  setCurrentStep: (step: FormStep) => void;
  markStepCompleted: (step: FormStep) => void;
  setJobDescription: (description: string) => void;
  setGeneratedResume: (resume: any) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetForm: () => void;
  
  // Computed
  getCompletionPercentage: () => number;
  isStepCompleted: (step: FormStep) => boolean;
  canProceedToStep: (step: FormStep) => boolean;
}

const stepOrder: FormStep[] = [
  'personal',
  'contact', 
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'review'
];

export const useResumeStore = create<ResumeState>()(
  persist(
    (set, get) => ({
      // Initial state
      resumeData: createEmptyResume(),
      currentStep: 'personal',
      completedSteps: [],
      isLoading: false,
      error: null,
      jobDescription: '',
      generatedResume: null,
      
      // Actions - Fixed to prevent infinite loops
      updateResumeData: (data) => {
        set((state) => ({
          resumeData: { ...state.resumeData, ...data }
        }));
      },
      
      setCurrentStep: (step) => {
        set({ currentStep: step });
      },
      
      markStepCompleted: (step) => {
        set((state) => ({
          completedSteps: state.completedSteps.includes(step) 
            ? state.completedSteps 
            : [...state.completedSteps, step]
        }));
      },
      
      setJobDescription: (description) => {
        set({ jobDescription: description });
      },
      
      setGeneratedResume: (resume) => {
        set({ generatedResume: resume });
      },
      
      setLoading: (loading) => {
        set({ isLoading: loading });
      },
      
      setError: (error) => {
        set({ error });
      },
      
      resetForm: () => {
        set({
          resumeData: createEmptyResume(),
          currentStep: 'personal',
          completedSteps: [],
          isLoading: false,
          error: null,
          jobDescription: '',
          generatedResume: null,
        });
      },
      
      // Computed functions
      getCompletionPercentage: () => {
        const state = get();
        return getResumeCompletionPercentage(state.resumeData);
      },
      
      isStepCompleted: (step) => {
        const state = get();
        const data = state.resumeData;

        switch (step) {
          case 'personal':
            return !!data.name;
          case 'contact':
            return !!data.contact?.email && !!data.contact?.phone;
          case 'summary':
            return !!data.summary && data.summary.length >= 50;
          case 'experience':
            return !!(data.experience && data.experience.length > 0);
          case 'education':
            return !!(data.education && data.education.length > 0);
          case 'skills':
            return !!(data.skills && data.skills.length > 0);
          case 'projects':
            return true; // Optional step
          case 'certifications':
            return true; // Optional step
          case 'review':
            return true; // Always accessible
          default:
            return false;
        }
      },
      
      canProceedToStep: (targetStep) => {
        const state = get();
        const targetIndex = stepOrder.indexOf(targetStep);
        const currentIndex = stepOrder.indexOf(state.currentStep);
        
        // Can always go back
        if (targetIndex <= currentIndex) return true;
        
        // Can only go forward if all previous required steps are completed
        for (let i = 0; i < targetIndex; i++) {
          const step = stepOrder[i];
          if (!get().isStepCompleted(step)) {
            return false;
          }
        }
        
        return true;
      },
    }),
    {
      name: 'resume-store',
      partialize: (state) => ({
        resumeData: state.resumeData,
        jobDescription: state.jobDescription,
        currentStep: state.currentStep,
        completedSteps: state.completedSteps,
      }),
    }
  )
);
