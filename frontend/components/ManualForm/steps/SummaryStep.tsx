import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect, useState } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { SparklesIcon } from '@heroicons/react/24/outline';

const schema = yup.object({
  summary: yup.string().required('Professional summary is required').min(50, 'Summary must be at least 50 characters'),
});

type FormData = yup.InferType<typeof schema>;

const summaryTips = [
  'Start with your years of experience and key expertise',
  'Mention 2-3 of your most relevant skills',
  'Include a notable achievement or metric',
  'Keep it concise (2-4 sentences)',
  'Tailor it to your target role',
];

const sampleSummaries = [
  'Experienced Full Stack Developer with 5+ years of expertise in React, Node.js, and cloud technologies. Proven track record of delivering scalable web applications and leading cross-functional teams to achieve business objectives.',
  'Results-driven Marketing Manager with 7+ years of experience in digital marketing and brand management. Successfully increased brand awareness by 150% and generated $2M+ in revenue through strategic campaigns.',
  'Dedicated Software Engineer with 3+ years of experience in Python and machine learning. Passionate about developing innovative solutions that solve complex problems and improve user experiences.',
];

export default function SummaryStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();
  const [showTips, setShowTips] = useState(true);
  const [selectedSample, setSelectedSample] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      summary: resumeData.summary || '',
    },
    mode: 'onChange',
  });

  const watchedValues = watch();
  const summaryLength = watchedValues.summary?.length || 0;

  // Auto-save form data
  useEffect(() => {
    if (watchedValues.summary) {
      updateResumeData({ summary: watchedValues.summary });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedValues.summary]);

  // Mark step as completed when valid
  useEffect(() => {
    if (isValid && watchedValues.summary && summaryLength >= 50) {
      markStepCompleted('summary');
    }
  }, [isValid, watchedValues.summary, summaryLength, markStepCompleted]);

  const useSample = (index: number) => {
    setValue('summary', sampleSummaries[index]);
    setSelectedSample(index);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Write a compelling professional summary
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          This is your elevator pitch. Summarize your experience, skills, and what makes you unique.
        </p>
      </div>

      {/* Tips Section */}
      {showTips && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start">
            <SparklesIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                Tips for a great summary:
              </h4>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                {summaryTips.map((tip, index) => (
                  <li key={index} className="flex items-start">
                    <span className="w-1.5 h-1.5 bg-blue-600 dark:bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {tip}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setShowTips(false)}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline mt-2"
              >
                Hide tips
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sample Summaries */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
          Need inspiration? Try these examples:
        </h4>
        <div className="grid gap-3">
          {sampleSummaries.map((sample, index) => (
            <button
              key={index}
              onClick={() => useSample(index)}
              className={`text-left p-3 rounded-lg border transition-colors ${
                selectedSample === index
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {sample}
              </p>
            </button>
          ))}
        </div>
      </div>

      <form className="space-y-6">
        <div>
          <label htmlFor="summary" className="label">
            Professional Summary *
          </label>
          <textarea
            {...register('summary')}
            id="summary"
            rows={4}
            placeholder="Write a brief summary of your professional background, key skills, and career objectives..."
            className={`input resize-none ${errors.summary ? 'input-error' : ''}`}
          />
          <div className="flex justify-between items-center mt-1">
            <div>
              {errors.summary && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {errors.summary.message}
                </p>
              )}
            </div>
            <p className={`text-sm ${
              summaryLength < 50 
                ? 'text-red-600 dark:text-red-400' 
                : summaryLength > 200 
                ? 'text-yellow-600 dark:text-yellow-400'
                : 'text-green-600 dark:text-green-400'
            }`}>
              {summaryLength} characters {summaryLength < 50 && `(${50 - summaryLength} more needed)`}
            </p>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Aim for 50-200 characters. This will appear at the top of your resume.
          </p>
        </div>

        {/* Preview */}
        {watchedValues.summary && summaryLength >= 50 && (
          <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
              Preview:
            </h4>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Professional Summary
              </h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {watchedValues.summary}
              </p>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
