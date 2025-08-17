import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';

const schema = yup.object({
  name: yup.string().required('Full name is required').min(2, 'Name must be at least 2 characters'),
});

type FormData = yup.InferType<typeof schema>;

export default function PersonalInfoStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: resumeData.name || '',
    },
    mode: 'onChange',
  });

  const watchedValues = watch();

  // Auto-save form data
  useEffect(() => {
    if (watchedValues.name) {
      updateResumeData({ name: watchedValues.name });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedValues.name]);

  // Mark step as completed when valid
  useEffect(() => {
    if (isValid && watchedValues.name) {
      markStepCompleted('personal');
    }
  }, [isValid, watchedValues.name, markStepCompleted]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Let's start with your basic information
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          This information will appear at the top of your resume.
        </p>
      </div>

      <form className="space-y-6">
        <div>
          <label htmlFor="name" className="label">
            Full Name *
          </label>
          <input
            {...register('name')}
            type="text"
            id="name"
            placeholder="e.g., John Doe"
            className={`input ${errors.name ? 'input-error' : ''}`}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {errors.name.message}
            </p>
          )}
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Use your full legal name as it appears on official documents.
          </p>
        </div>

        {/* Preview */}
        {watchedValues.name && (
          <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
              Preview:
            </h4>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {watchedValues.name}
              </h1>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
