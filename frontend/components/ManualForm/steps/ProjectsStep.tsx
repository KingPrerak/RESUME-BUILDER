import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const projectSchema = yup.object({
  name: yup.string().required('Project name is required'),
  description: yup.string().required('Project description is required'),
  link: yup.string().url('Invalid URL'),
  techStack: yup.array().of(yup.string()),
});

const schema = yup.object({
  projects: yup.array().of(projectSchema),
});

type FormData = yup.InferType<typeof schema>;

export default function ProjectsStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();

  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      projects: resumeData.projects?.length ? resumeData.projects : [],
    },
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'projects',
  });

  const watchedValues = watch();

  // Auto-save form data
  useEffect(() => {
    if (watchedValues.projects) {
      const validProjects = watchedValues.projects.filter(project =>
        project.name && project.description
      );
      updateResumeData({ projects: validProjects });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedValues.projects]);

  // Mark step as completed (projects are optional)
  useEffect(() => {
    markStepCompleted('projects');
  }, [markStepCompleted]);

  const addProject = () => {
    append({
      name: '',
      description: '',
      link: '',
      techStack: [],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Showcase your projects (Optional)
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Add notable projects that demonstrate your skills and experience.
        </p>
      </div>

      <form className="space-y-8">
        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No projects added yet. Projects can help showcase your skills!
            </p>
            <button
              type="button"
              onClick={addProject}
              className="btn-primary"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Your First Project
            </button>
          </div>
        ) : (
          <>
            {fields.map((field, index) => (
              <div key={field.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-md font-medium text-gray-900 dark:text-white">
                    Project #{index + 1}
                  </h4>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Project Name *</label>
                    <input
                      {...register(`projects.${index}.name`)}
                      type="text"
                      placeholder="e.g., E-commerce Platform"
                      className={`input ${errors.projects?.[index]?.name ? 'input-error' : ''}`}
                    />
                    {errors.projects?.[index]?.name && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.projects[index]?.name?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="label">Project Link</label>
                    <input
                      {...register(`projects.${index}.link`)}
                      type="url"
                      placeholder="https://github.com/username/project"
                      className={`input ${errors.projects?.[index]?.link ? 'input-error' : ''}`}
                    />
                    {errors.projects?.[index]?.link && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.projects[index]?.link?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="label">Description *</label>
                  <textarea
                    {...register(`projects.${index}.description`)}
                    rows={3}
                    placeholder="Describe what the project does, your role, and key achievements..."
                    className={`input resize-none ${errors.projects?.[index]?.description ? 'input-error' : ''}`}
                  />
                  {errors.projects?.[index]?.description && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.projects[index]?.description?.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="label">Technologies Used</label>
                  <input
                    {...register(`projects.${index}.techStack`)}
                    type="text"
                    placeholder="e.g., React, Node.js, MongoDB (comma-separated)"
                    className="input"
                  />
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Separate technologies with commas
                  </p>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addProject}
              className="btn-outline w-full"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Another Project
            </button>
          </>
        )}
      </form>

      {/* Tips */}
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-green-900 dark:text-green-100 mb-2">
          Project tips:
        </h4>
        <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
          <li>• Include personal, academic, or professional projects</li>
          <li>• Focus on projects relevant to your target role</li>
          <li>• Mention your specific contributions and impact</li>
          <li>• Include links to live demos or source code when possible</li>
        </ul>
      </div>
    </div>
  );
}
