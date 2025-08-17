import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const educationSchema = yup.object({
  institution: yup.string().required('Institution name is required'),
  degree: yup.string().required('Degree is required'),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().required('End date is required'),
  gpa: yup.string(),
  location: yup.string(),
  honors: yup.string(),
});

const schema = yup.object({
  education: yup.array().of(educationSchema).min(1, 'At least one education entry is required'),
});

type FormData = yup.InferType<typeof schema>;

export default function EducationStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();

  const {
    register,
    control,
    watch,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      education: resumeData.education?.length ? resumeData.education : [
        {
          institution: '',
          degree: '',
          startDate: '',
          endDate: '',
          gpa: '',
          location: '',
          honors: [],
        }
      ],
    },
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'education',
  });

  const watchedValues = watch();

  // Auto-save form data
  useEffect(() => {
    if (watchedValues.education) {
      const validEducation = watchedValues.education.filter(edu =>
        edu.institution && edu.degree && edu.startDate && edu.endDate
      );
      updateResumeData({ education: validEducation });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedValues.education]);

  // Mark step as completed when valid
  useEffect(() => {
    if (isValid && watchedValues.education?.length > 0) {
      const hasValidEducation = watchedValues.education.some(edu => 
        edu.institution && edu.degree && edu.startDate && edu.endDate
      );
      if (hasValidEducation) {
        markStepCompleted('education');
      }
    }
  }, [isValid, watchedValues.education, markStepCompleted]);

  const addEducation = () => {
    append({
      institution: '',
      degree: '',
      startDate: '',
      endDate: '',
      gpa: '',
      location: '',
      honors: '',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Add your educational background
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Include your degrees, certifications, and relevant coursework.
        </p>
      </div>

      <form className="space-y-8">
        {fields.map((field, index) => (
          <div key={field.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-md font-medium text-gray-900 dark:text-white">
                Education #{index + 1}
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
                <label className="label">Degree *</label>
                <input
                  {...register(`education.${index}.degree`)}
                  type="text"
                  placeholder="e.g., Bachelor of Science in Computer Science"
                  className={`input ${errors.education?.[index]?.degree ? 'input-error' : ''}`}
                />
                {errors.education?.[index]?.degree && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.education[index]?.degree?.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Institution *</label>
                <input
                  {...register(`education.${index}.institution`)}
                  type="text"
                  placeholder="e.g., University of California, Berkeley"
                  className={`input ${errors.education?.[index]?.institution ? 'input-error' : ''}`}
                />
                {errors.education?.[index]?.institution && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.education[index]?.institution?.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="label">Start Date *</label>
                <input
                  {...register(`education.${index}.startDate`)}
                  type="month"
                  className={`input ${errors.education?.[index]?.startDate ? 'input-error' : ''}`}
                />
                {errors.education?.[index]?.startDate && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.education[index]?.startDate?.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">End Date *</label>
                <input
                  {...register(`education.${index}.endDate`)}
                  type="month"
                  className={`input ${errors.education?.[index]?.endDate ? 'input-error' : ''}`}
                />
                {errors.education?.[index]?.endDate && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.education[index]?.endDate?.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">GPA (Optional)</label>
                <input
                  {...register(`education.${index}.gpa`)}
                  type="text"
                  placeholder="e.g., 3.8/4.0"
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Location</label>
              <input
                {...register(`education.${index}.location`)}
                type="text"
                placeholder="e.g., Berkeley, CA"
                className="input"
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addEducation}
          className="btn-outline w-full"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Add Another Education
        </button>
      </form>
    </div>
  );
}
