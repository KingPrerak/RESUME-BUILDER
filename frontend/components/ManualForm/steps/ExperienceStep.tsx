import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const experienceSchema = yup.object({
  company: yup.string().required('Company name is required'),
  position: yup.string().required('Job title is required'),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().when('current', {
    is: false,
    then: (schema) => schema.required('End date is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  current: yup.boolean(),
  location: yup.string(),
  achievements: yup.array().of(yup.string().required()).min(1, 'At least one achievement is required'),
});

const schema = yup.object({
  experience: yup.array().of(experienceSchema).min(1, 'At least one work experience is required'),
});

type FormData = yup.InferType<typeof schema>;

const achievementTips = [
  'Start with action verbs (Led, Developed, Increased, etc.)',
  'Include specific numbers and metrics when possible',
  'Focus on results and impact, not just responsibilities',
  'Keep each point concise (1-2 lines)',
];

export default function ExperienceStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();

  const {
    register,
    control,
    watch,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      experience: resumeData.experience?.length ? resumeData.experience : [
        {
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          current: false,
          location: '',
          achievements: [''],
        }
      ],
    },
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'experience',
  });

  const watchedValues = watch();

  // Auto-save form data
  useEffect(() => {
    if (watchedValues.experience) {
      const validExperience = watchedValues.experience.filter(exp =>
        exp.company && exp.position && exp.startDate && exp.achievements?.some(ach => ach.trim())
      );
      updateResumeData({ experience: validExperience });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedValues.experience]);

  // Mark step as completed when valid
  useEffect(() => {
    if (isValid && watchedValues.experience?.length > 0) {
      const hasValidExperience = watchedValues.experience.some(exp => 
        exp.company && exp.position && exp.startDate && exp.achievements?.some(ach => ach.trim())
      );
      if (hasValidExperience) {
        markStepCompleted('experience');
      }
    }
  }, [isValid, watchedValues.experience, markStepCompleted]);

  const addExperience = () => {
    append({
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      isCurrentRole: false,
      location: '',
      achievements: [''],
    });
  };

  const addAchievement = (experienceIndex: number) => {
    const currentAchievements = watchedValues.experience[experienceIndex]?.achievements || [];
    const updatedExperience = [...watchedValues.experience];
    updatedExperience[experienceIndex] = {
      ...updatedExperience[experienceIndex],
      achievements: [...currentAchievements, ''],
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Tell us about your work experience
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          List your work experience starting with your most recent position.
        </p>
      </div>

      {/* Tips */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-yellow-900 dark:text-yellow-100 mb-2">
          Tips for writing achievements:
        </h4>
        <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
          {achievementTips.map((tip, index) => (
            <li key={index} className="flex items-start">
              <span className="w-1.5 h-1.5 bg-yellow-600 dark:bg-yellow-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
              {tip}
            </li>
          ))}
        </ul>
      </div>

      <form className="space-y-8">
        {fields.map((field, index) => (
          <div key={field.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-md font-medium text-gray-900 dark:text-white">
                Experience #{index + 1}
              </h4>
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label">Job Title *</label>
                <input
                  {...register(`experience.${index}.position`)}
                  type="text"
                  placeholder="e.g., Senior Software Engineer"
                  className={`input ${errors.experience?.[index]?.position ? 'input-error' : ''}`}
                />
                {errors.experience?.[index]?.position && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.experience[index]?.position?.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Company *</label>
                <input
                  {...register(`experience.${index}.company`)}
                  type="text"
                  placeholder="e.g., Tech Innovations Inc."
                  className={`input ${errors.experience?.[index]?.company ? 'input-error' : ''}`}
                />
                {errors.experience?.[index]?.company && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.experience[index]?.company?.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="label">Start Date *</label>
                <input
                  {...register(`experience.${index}.startDate`)}
                  type="month"
                  className={`input ${errors.experience?.[index]?.startDate ? 'input-error' : ''}`}
                />
                {errors.experience?.[index]?.startDate && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.experience[index]?.startDate?.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">End Date</label>
                <input
                  {...register(`experience.${index}.endDate`)}
                  type="month"
                  disabled={watchedValues.experience?.[index]?.current}
                  className={`input ${errors.experience?.[index]?.endDate ? 'input-error' : ''} ${
                    watchedValues.experience?.[index]?.current ? 'opacity-50' : ''
                  }`}
                />
                {errors.experience?.[index]?.endDate && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.experience[index]?.endDate?.message}
                  </p>
                )}
              </div>

              <div className="flex items-center">
                <input
                  {...register(`experience.${index}.current`)}
                  type="checkbox"
                  id={`current-${index}`}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor={`current-${index}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                  Current position
                </label>
              </div>
            </div>

            <div className="mb-4">
              <label className="label">Location</label>
              <input
                {...register(`experience.${index}.location`)}
                type="text"
                placeholder="e.g., San Francisco, CA"
                className="input"
              />
            </div>

            <div>
              <label className="label">Key Achievements *</label>
              <div className="space-y-2">
                {watchedValues.experience?.[index]?.achievements?.map((_, achIndex) => (
                  <div key={achIndex} className="flex gap-2">
                    <input
                      {...register(`experience.${index}.achievements.${achIndex}`)}
                      type="text"
                      placeholder="e.g., Led development of microservices architecture serving 1M+ users"
                      className="input flex-1"
                    />
                    {(watchedValues.experience?.[index]?.achievements?.length || 0) > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const currentAchievements = watchedValues.experience[index]?.achievements || [];
                          const updatedAchievements = currentAchievements.filter((_, i) => i !== achIndex);
                          const updatedExperience = [...watchedValues.experience];
                          updatedExperience[index] = {
                            ...updatedExperience[index],
                            achievements: updatedAchievements,
                          };
                        }}
                        className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-2"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addAchievement(index)}
                  className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 text-sm flex items-center"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add another achievement
                </button>
              </div>
              {errors.experience?.[index]?.achievements && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  At least one achievement is required
                </p>
              )}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addExperience}
          className="btn-outline w-full"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Add Another Experience
        </button>
      </form>
    </div>
  );
}
