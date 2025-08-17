import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  UserIcon,
  PhoneIcon,
  DocumentTextIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  CpuChipIcon,
  CodeBracketIcon,
  TrophyIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { useResumeStore } from '@/store/resumeStore';
import { FormStep } from '@/types/resumeSchema';

// Step components
import PersonalInfoStep from './steps/PersonalInfoStep';
import ContactInfoStep from './steps/ContactInfoStep';
import SummaryStep from './steps/SummaryStep';
import ExperienceStep from './steps/ExperienceStep';
import EducationStep from './steps/EducationStep';
import SkillsStep from './steps/SkillsStep';
import ProjectsStep from './steps/ProjectsStep';
import CertificationsStep from './steps/CertificationsStep';
import ReviewStep from './steps/ReviewStep';

const steps = [
  {
    id: 'personal' as FormStep,
    title: 'Personal Info',
    description: 'Basic personal information',
    icon: UserIcon,
    component: PersonalInfoStep,
  },
  {
    id: 'contact' as FormStep,
    title: 'Contact',
    description: 'Contact details',
    icon: PhoneIcon,
    component: ContactInfoStep,
  },
  {
    id: 'summary' as FormStep,
    title: 'Summary',
    description: 'Professional summary',
    icon: DocumentTextIcon,
    component: SummaryStep,
  },
  {
    id: 'experience' as FormStep,
    title: 'Experience',
    description: 'Work experience',
    icon: BriefcaseIcon,
    component: ExperienceStep,
  },
  {
    id: 'education' as FormStep,
    title: 'Education',
    description: 'Educational background',
    icon: AcademicCapIcon,
    component: EducationStep,
  },
  {
    id: 'skills' as FormStep,
    title: 'Skills',
    description: 'Technical & soft skills',
    icon: CpuChipIcon,
    component: SkillsStep,
  },
  {
    id: 'projects' as FormStep,
    title: 'Projects',
    description: 'Notable projects',
    icon: CodeBracketIcon,
    component: ProjectsStep,
  },
  {
    id: 'certifications' as FormStep,
    title: 'Certifications',
    description: 'Certifications & awards',
    icon: TrophyIcon,
    component: CertificationsStep,
  },
  {
    id: 'review' as FormStep,
    title: 'Review',
    description: 'Review & generate',
    icon: EyeIcon,
    component: ReviewStep,
  },
];

export default function FormWizard() {
  const {
    currentStep,
    setCurrentStep,
    isStepCompleted,
    canProceedToStep,
    getCompletionPercentage,
  } = useResumeStore();

  const currentStepIndex = steps.findIndex(step => step.id === currentStep);
  const currentStepData = steps[currentStepIndex] || steps[0]; // Fallback to first step
  const CurrentStepComponent = currentStepData?.component;

  const goToStep = (stepId: FormStep) => {
    if (canProceedToStep(stepId)) {
      setCurrentStep(stepId);
    }
  };

  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1].id);
    }
  };

  const goToNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1].id);
    }
  };

  const completionPercentage = getCompletionPercentage();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Progress Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Progress Bar */}
          <div className="py-4">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                Resume Builder
              </h1>
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {completionPercentage}% Complete
              </span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          {/* Step Navigation */}
          <div className="flex overflow-x-auto pb-4 space-x-8">
            {steps.map((step, index) => {
              const isCompleted = isStepCompleted(step.id);
              const isCurrent = step.id === currentStep;
              const canAccess = canProceedToStep(step.id);

              return (
                <button
                  key={step.id}
                  onClick={() => goToStep(step.id)}
                  disabled={!canAccess}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${
                    isCurrent
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : isCompleted
                      ? 'text-success-600 dark:text-success-400 hover:bg-success-50 dark:hover:bg-success-900/20'
                      : canAccess
                      ? 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      : 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    isCompleted
                      ? 'bg-success-500 text-white'
                      : isCurrent
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}>
                    {isCompleted ? (
                      <CheckCircleIcon className="w-4 h-4" />
                    ) : (
                      <span className="text-xs font-medium">{index + 1}</span>
                    )}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium">{step.title}</div>
                    <div className="text-xs opacity-75">{step.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card">
          <div className="card-header">
            <div className="flex items-center space-x-3">
              {currentStepData?.icon && (
                <currentStepData.icon className="w-6 h-6 text-primary-600" />
              )}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {currentStepData.title}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {currentStepData.description}
                </p>
              </div>
            </div>
          </div>

          <div className="card-body">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {CurrentStepComponent && <CurrentStepComponent />}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="card-footer">
            <div className="flex justify-between">
              <button
                onClick={goToPreviousStep}
                disabled={currentStepIndex === 0}
                className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeftIcon className="w-4 h-4 mr-2" />
                Previous
              </button>

              <div className="text-sm text-gray-500 dark:text-gray-400">
                Step {currentStepIndex + 1} of {steps.length}
              </div>

              <button
                onClick={goToNextStep}
                disabled={currentStepIndex === steps.length - 1}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRightIcon className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
