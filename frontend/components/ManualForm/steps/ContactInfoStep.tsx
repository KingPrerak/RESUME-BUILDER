import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';

const schema = yup.object({
  email: yup.string().required('Email is required').email('Invalid email format'),
  phone: yup.string().required('Phone number is required').min(10, 'Phone number must be at least 10 digits'),
  location: yup.string(),
  linkedin: yup.string().url('Invalid LinkedIn URL'),
  github: yup.string().url('Invalid GitHub URL'),
  portfolio: yup.string().url('Invalid portfolio URL'),
});

type FormData = yup.InferType<typeof schema>;

export default function ContactInfoStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      email: resumeData.contact?.email || '',
      phone: resumeData.contact?.phone || '',
      location: resumeData.contact?.location || '',
      linkedin: resumeData.contact?.linkedin || '',
      github: resumeData.contact?.github || '',
      portfolio: resumeData.contact?.portfolio || '',
    },
    mode: 'onChange',
  });

  const watchedValues = watch();

  // Auto-save form data
  useEffect(() => {
    updateResumeData({
      contact: {
        email: watchedValues.email || '',
        phone: watchedValues.phone || '',
        location: watchedValues.location || '',
        linkedin: watchedValues.linkedin || '',
        github: watchedValues.github || '',
        portfolio: watchedValues.portfolio || '',
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedValues.email, watchedValues.phone, watchedValues.location, watchedValues.linkedin, watchedValues.github, watchedValues.portfolio]);

  // Mark step as completed when required fields are valid
  useEffect(() => {
    if (watchedValues.email && watchedValues.phone && !errors.email && !errors.phone) {
      markStepCompleted('contact');
    }
  }, [watchedValues.email, watchedValues.phone, errors.email, errors.phone, markStepCompleted]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          How can employers reach you?
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Add your contact information so employers can get in touch.
        </p>
      </div>

      <form className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="email" className="label">
              Email Address *
            </label>
            <input
              {...register('email')}
              type="email"
              id="email"
              placeholder="john.doe@email.com"
              className={`input ${errors.email ? 'input-error' : ''}`}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="label">
              Phone Number *
            </label>
            <input
              {...register('phone')}
              type="tel"
              id="phone"
              placeholder="+1 (555) 123-4567"
              className={`input ${errors.phone ? 'input-error' : ''}`}
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="location" className="label">
            Location
          </label>
          <input
            {...register('location')}
            type="text"
            id="location"
            placeholder="San Francisco, CA"
            className="input"
          />
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            City, State or City, Country format is preferred.
          </p>
        </div>

        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-900 dark:text-white">
            Professional Links (Optional)
          </h4>
          
          <div>
            <label htmlFor="linkedin" className="label">
              LinkedIn Profile
            </label>
            <input
              {...register('linkedin')}
              type="url"
              id="linkedin"
              placeholder="https://linkedin.com/in/johndoe"
              className={`input ${errors.linkedin ? 'input-error' : ''}`}
            />
            {errors.linkedin && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.linkedin.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="github" className="label">
              GitHub Profile
            </label>
            <input
              {...register('github')}
              type="url"
              id="github"
              placeholder="https://github.com/johndoe"
              className={`input ${errors.github ? 'input-error' : ''}`}
            />
            {errors.github && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.github.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="portfolio" className="label">
              Portfolio Website
            </label>
            <input
              {...register('portfolio')}
              type="url"
              id="portfolio"
              placeholder="https://johndoe.dev"
              className={`input ${errors.portfolio ? 'input-error' : ''}`}
            />
            {errors.portfolio && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.portfolio.message}
              </p>
            )}
          </div>
        </div>

        {/* Preview */}
        {(watchedValues.email || watchedValues.phone) && (
          <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
              Preview:
            </h4>
            <div className="text-center space-y-1">
              <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                {watchedValues.email && <span>{watchedValues.email}</span>}
                {watchedValues.phone && <span>{watchedValues.phone}</span>}
                {watchedValues.location && <span>{watchedValues.location}</span>}
              </div>
              {(watchedValues.linkedin || watchedValues.github || watchedValues.portfolio) && (
                <div className="flex flex-wrap justify-center gap-4 mt-2 text-sm">
                  {watchedValues.linkedin && (
                    <a href={watchedValues.linkedin} className="text-primary-600 hover:underline">
                      LinkedIn
                    </a>
                  )}
                  {watchedValues.github && (
                    <a href={watchedValues.github} className="text-primary-600 hover:underline">
                      GitHub
                    </a>
                  )}
                  {watchedValues.portfolio && (
                    <a href={watchedValues.portfolio} className="text-primary-600 hover:underline">
                      Portfolio
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
