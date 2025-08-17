import { useState } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { apiClient } from '@/utils/api';
import { toast } from 'react-hot-toast';
import { 
  SparklesIcon, 
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export default function ReviewStep() {
  const { 
    resumeData, 
    jobDescription, 
    setJobDescription,
    setGeneratedResume,
    setLoading,
    isLoading,
    getCompletionPercentage 
  } = useResumeStore();

  const [showJobDescriptionInput, setShowJobDescriptionInput] = useState(!jobDescription);
  const completionPercentage = getCompletionPercentage();

  const handleGenerateResume = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please add a job description to generate an optimized resume');
      setShowJobDescriptionInput(true);
      return;
    }

    if (completionPercentage < 70) {
      toast.error('Please complete more sections before generating your resume');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.generateResume({
        userData: resumeData as any,
        jobDescription,
        preferences: {
          template: 'modern',
          colorScheme: 'blue',
        },
      });

      if (response.success) {
        setGeneratedResume(response.data);
        toast.success('Resume generated successfully!');
        // Navigate to preview page
        window.location.href = '/preview';
      } else {
        toast.error(response.error || 'Failed to generate resume');
      }
    } catch (error) {
      console.error('Resume generation error:', error);
      toast.error('Failed to generate resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getCompletionStatus = () => {
    if (completionPercentage >= 90) return { color: 'green', text: 'Excellent' };
    if (completionPercentage >= 70) return { color: 'blue', text: 'Good' };
    if (completionPercentage >= 50) return { color: 'yellow', text: 'Fair' };
    return { color: 'red', text: 'Needs Work' };
  };

  const status = getCompletionStatus();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Review and Generate Your Resume
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Review your information and add a job description to generate an AI-optimized resume.
        </p>
      </div>

      {/* Completion Status */}
      <div className={`border rounded-lg p-4 ${
        status.color === 'green' ? 'border-green-200 bg-green-50 dark:bg-green-900/20' :
        status.color === 'blue' ? 'border-blue-200 bg-blue-50 dark:bg-blue-900/20' :
        status.color === 'yellow' ? 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20' :
        'border-red-200 bg-red-50 dark:bg-red-900/20'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {status.color === 'green' ? (
              <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
            ) : (
              <ExclamationTriangleIcon className={`h-5 w-5 mr-2 ${
                status.color === 'blue' ? 'text-blue-600' :
                status.color === 'yellow' ? 'text-yellow-600' :
                'text-red-600'
              }`} />
            )}
            <span className={`font-medium ${
              status.color === 'green' ? 'text-green-900 dark:text-green-100' :
              status.color === 'blue' ? 'text-blue-900 dark:text-blue-100' :
              status.color === 'yellow' ? 'text-yellow-900 dark:text-yellow-100' :
              'text-red-900 dark:text-red-100'
            }`}>
              Resume Completion: {status.text}
            </span>
          </div>
          <span className={`text-sm font-medium ${
            status.color === 'green' ? 'text-green-700 dark:text-green-300' :
            status.color === 'blue' ? 'text-blue-700 dark:text-blue-300' :
            status.color === 'yellow' ? 'text-yellow-700 dark:text-yellow-300' :
            'text-red-700 dark:text-red-300'
          }`}>
            {completionPercentage}%
          </span>
        </div>
        <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              status.color === 'green' ? 'bg-green-500' :
              status.color === 'blue' ? 'bg-blue-500' :
              status.color === 'yellow' ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Resume Summary */}
      <div className="card">
        <div className="card-header">
          <h4 className="text-md font-medium text-gray-900 dark:text-white">
            Resume Summary
          </h4>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary-600">{resumeData.experience?.length || 0}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Experience</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">{resumeData.education?.length || 0}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Education</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">{resumeData.skills?.length || 0}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Skills</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">{resumeData.projects?.length || 0}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Projects</div>
            </div>
          </div>

          {resumeData.name && (
            <div>
              <h5 className="font-medium text-gray-900 dark:text-white mb-1">Name</h5>
              <p className="text-gray-600 dark:text-gray-300">{resumeData.name}</p>
            </div>
          )}

          {resumeData.contact?.email && (
            <div>
              <h5 className="font-medium text-gray-900 dark:text-white mb-1">Contact</h5>
              <p className="text-gray-600 dark:text-gray-300">
                {resumeData.contact.email} • {resumeData.contact.phone}
              </p>
            </div>
          )}

          {resumeData.summary && (
            <div>
              <h5 className="font-medium text-gray-900 dark:text-white mb-1">Summary</h5>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                {resumeData.summary.substring(0, 150)}
                {resumeData.summary.length > 150 ? '...' : ''}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Job Description Input */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h4 className="text-md font-medium text-gray-900 dark:text-white">
              Job Description (Required for AI Optimization)
            </h4>
            {jobDescription && !showJobDescriptionInput && (
              <button
                onClick={() => setShowJobDescriptionInput(true)}
                className="text-primary-600 hover:text-primary-700 text-sm"
              >
                Edit
              </button>
            )}
          </div>
        </div>
        <div className="card-body">
          {showJobDescriptionInput ? (
            <div className="space-y-4">
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here to get an AI-optimized resume tailored for this specific position..."
                rows={6}
                className="input resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowJobDescriptionInput(false)}
                  disabled={!jobDescription.trim()}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Job Description
                </button>
                {jobDescription && (
                  <button
                    onClick={() => setShowJobDescriptionInput(false)}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ) : jobDescription ? (
            <div>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
                {jobDescription.substring(0, 200)}
                {jobDescription.length > 200 ? '...' : ''}
              </p>
              <div className="text-xs text-green-600 dark:text-green-400">
                ✓ Job description added ({jobDescription.length} characters)
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <DocumentTextIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Add a job description to get AI-powered optimization
              </p>
              <button
                onClick={() => setShowJobDescriptionInput(true)}
                className="btn-primary"
              >
                Add Job Description
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Generate Button */}
      <div className="text-center">
        <button
          onClick={handleGenerateResume}
          disabled={isLoading || !jobDescription.trim() || completionPercentage < 70}
          className="btn-primary btn-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="spinner w-5 h-5 mr-2" />
              Generating Resume...
            </>
          ) : (
            <>
              <SparklesIcon className="h-5 w-5 mr-2" />
              Generate AI-Optimized Resume
            </>
          )}
        </button>
        
        {completionPercentage < 70 && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-2">
            Complete at least 70% of your resume to generate
          </p>
        )}
        
        {!jobDescription.trim() && completionPercentage >= 70 && (
          <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2">
            Add a job description for AI optimization
          </p>
        )}
      </div>
    </div>
  );
}
