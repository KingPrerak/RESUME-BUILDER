import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LinkIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  SparklesIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { apiClient, detectPortfolioType, isValidUrl } from '@/utils/api';
import { useResumeStore } from '@/store/resumeStore';
import { toast } from 'react-hot-toast';

const schema = yup.object({
  url: yup.string().required('URL is required').url('Please enter a valid URL'),
});

type FormData = yup.InferType<typeof schema>;

interface FetchState {
  isLoading: boolean;
  result: any | null;
  error: string | null;
}

const portfolioExamples = [
  {
    type: 'github' as const,
    url: 'https://github.com/username',
    description: 'GitHub profile with repositories and contributions',
    features: ['Repositories', 'Contributions', 'Languages', 'Profile info'],
  },
  {
    type: 'linkedin' as const,
    url: 'https://linkedin.com/in/username',
    description: 'LinkedIn profile with professional experience',
    features: ['Experience', 'Education', 'Skills', 'Connections'],
  },
  {
    type: 'website' as const,
    url: 'https://yourname.dev',
    description: 'Personal website or portfolio',
    features: ['About section', 'Projects', 'Contact info', 'Blog posts'],
  },
];

export default function PortfolioInput() {
  const { updateResumeData } = useResumeStore();
  const [fetchState, setFetchState] = useState<FetchState>({
    isLoading: false,
    result: null,
    error: null,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    mode: 'onChange',
  });

  const watchedUrl = watch('url');
  const detectedType = watchedUrl ? detectPortfolioType(watchedUrl) : null;

  const onSubmit = async (data: FormData) => {
    const { url } = data;
    
    setFetchState({
      isLoading: true,
      result: null,
      error: null,
    });

    try {
      // First validate the URL
      const validation = await apiClient.validatePortfolioUrl(url);
      
      if (!validation.data?.isValid) {
        throw new Error(validation.data?.error || 'URL is not accessible');
      }

      // Fetch portfolio data
      const type = detectPortfolioType(url);
      const result = await apiClient.fetchPortfolio({ url, type });

      if (result.success && result.data) {
        setFetchState({
          isLoading: false,
          result: result.data,
          error: null,
        });

        // Update resume store with fetched data
        if (result.data.extractedData) {
          updateResumeData(result.data.extractedData);
          toast.success('Portfolio data imported successfully!');
        }
      } else {
        throw new Error(result.error || 'Failed to fetch portfolio data');
      }
    } catch (error) {
      console.error('Portfolio fetch error:', error);
      setFetchState({
        isLoading: false,
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch portfolio data',
      });
      toast.error('Failed to fetch portfolio data. Please try again.');
    }
  };

  const useExample = (example: typeof portfolioExamples[0]) => {
    setValue('url', example.url);
  };

  const resetFetch = () => {
    setFetchState({
      isLoading: false,
      result: null,
      error: null,
    });
  };

  const { isLoading, result, error } = fetchState;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Import from Portfolio
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Connect your GitHub, LinkedIn, or personal website to automatically populate your resume.
        </p>
      </div>

      {/* URL Input Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="url" className="label">
            Portfolio URL *
          </label>
          <div className="relative">
            <input
              {...register('url')}
              type="url"
              id="url"
              placeholder="https://github.com/username or https://linkedin.com/in/username"
              className={`input pl-10 ${errors.url ? 'input-error' : ''}`}
            />
            <LinkIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          </div>
          {errors.url && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {errors.url.message}
            </p>
          )}
          
          {/* URL Type Detection */}
          {watchedUrl && isValidUrl(watchedUrl) && detectedType && (
            <div className="mt-2 flex items-center space-x-2">
              <GlobeAltIcon className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-600 dark:text-green-400 capitalize">
                Detected: {detectedType} profile
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || !!errors.url}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="spinner w-4 h-4 mr-2" />
              Fetching Data...
            </>
          ) : (
            <>
              <SparklesIcon className="h-4 w-4 mr-2" />
              Import Portfolio Data
            </>
          )}
        </button>
      </form>

      {/* Results */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card border-red-200 dark:border-red-800"
          >
            <div className="card-body">
              <div className="flex items-start space-x-3">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-red-900 dark:text-red-100 mb-1">
                    Import Failed
                  </h4>
                  <p className="text-sm text-red-700 dark:text-red-300 mb-3">
                    {error}
                  </p>
                  <button
                    onClick={resetFetch}
                    className="btn-outline btn-sm"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card border-green-200 dark:border-green-800"
          >
            <div className="card-body">
              <div className="flex items-start space-x-3 mb-4">
                <CheckCircleIcon className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-green-900 dark:text-green-100 mb-1">
                    Data Imported Successfully!
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Portfolio data has been imported and added to your resume.
                  </p>
                </div>
              </div>

              {/* Import Summary */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                <h5 className="font-medium text-gray-900 dark:text-white mb-2">
                  Import Summary
                </h5>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-300">Source:</span>
                    <span className="ml-2 font-medium capitalize">{result.type}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-300">Profile:</span>
                    <span className="ml-2 font-medium">{result.metadata?.title || 'Unknown'}</span>
                  </div>
                </div>

                {result.extractedData && (
                  <div className="mt-3 space-y-2">
                    {result.extractedData.name && (
                      <div className="text-sm">
                        <span className="text-gray-600 dark:text-gray-300">Name:</span>
                        <span className="ml-2">{result.extractedData.name}</span>
                      </div>
                    )}
                    {result.extractedData.skills?.length > 0 && (
                      <div className="text-sm">
                        <span className="text-gray-600 dark:text-gray-300">Skills:</span>
                        <span className="ml-2">{result.extractedData.skills.length} imported</span>
                      </div>
                    )}
                    {result.extractedData.projects?.length > 0 && (
                      <div className="text-sm">
                        <span className="text-gray-600 dark:text-gray-300">Projects:</span>
                        <span className="ml-2">{result.extractedData.projects.length} imported</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => window.location.href = '/builder?mode=manual'}
                  className="btn-primary"
                >
                  Review & Edit
                </button>
                <button
                  onClick={resetFetch}
                  className="btn-outline"
                >
                  Import Another
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Examples */}
      {!result && !error && (
        <div>
          <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
            Supported Platforms
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {portfolioExamples.map((example, index) => (
              <div
                key={example.type}
                className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 hover:border-primary-300 transition-colors cursor-pointer"
                onClick={() => useExample(example)}
              >
                <h5 className="font-medium text-gray-900 dark:text-white mb-2 capitalize">
                  {example.type}
                </h5>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                  {example.description}
                </p>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                  {example.url}
                </div>
                <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  {example.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <div className="w-1 h-1 bg-primary-500 rounded-full mr-2"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-yellow-900 dark:text-yellow-100 mb-2">
          Tips for better data extraction:
        </h4>
        <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
          <li>• Ensure your profiles are public and up-to-date</li>
          <li>• GitHub: Include detailed README files and project descriptions</li>
          <li>• LinkedIn: Complete your profile with detailed experience</li>
          <li>• Personal websites: Use clear section headers and structured content</li>
        </ul>
      </div>
    </div>
  );
}
