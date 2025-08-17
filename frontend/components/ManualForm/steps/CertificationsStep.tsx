import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const certificationSchema = yup.object({
  name: yup.string().required('Certification name is required'),
  issuer: yup.string().required('Issuer is required'),
  issueDate: yup.string().required('Issue date is required'),
  expiryDate: yup.string(),
  credentialId: yup.string(),
  credentialUrl: yup.string().url('Invalid URL'),
});

const schema = yup.object({
  certifications: yup.array().of(certificationSchema),
});

type FormData = yup.InferType<typeof schema>;

export default function CertificationsStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();

  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      certifications: resumeData.certifications?.length ? resumeData.certifications : [],
    },
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'certifications',
  });

  const watchedValues = watch();

  // Auto-save form data
  useEffect(() => {
    if (watchedValues.certifications) {
      const validCertifications = watchedValues.certifications.filter(cert => 
        cert.name && cert.issuer && cert.issueDate
      );
      updateResumeData({ certifications: validCertifications });
    }
  }, [watchedValues, updateResumeData]);

  // Mark step as completed (certifications are optional)
  useEffect(() => {
    markStepCompleted('certifications');
  }, [markStepCompleted]);

  const addCertification = () => {
    append({
      name: '',
      issuer: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      credentialUrl: '',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Add your certifications (Optional)
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Include professional certifications, licenses, and awards that are relevant to your career.
        </p>
      </div>

      <form className="space-y-8">
        {fields.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No certifications added yet. Certifications can boost your credibility!
            </p>
            <button
              type="button"
              onClick={addCertification}
              className="btn-primary"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Your First Certification
            </button>
          </div>
        ) : (
          <>
            {fields.map((field, index) => (
              <div key={field.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-md font-medium text-gray-900 dark:text-white">
                    Certification #{index + 1}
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
                    <label className="label">Certification Name *</label>
                    <input
                      {...register(`certifications.${index}.name`)}
                      type="text"
                      placeholder="e.g., AWS Certified Solutions Architect"
                      className={`input ${errors.certifications?.[index]?.name ? 'input-error' : ''}`}
                    />
                    {errors.certifications?.[index]?.name && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.certifications[index]?.name?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="label">Issuing Organization *</label>
                    <input
                      {...register(`certifications.${index}.issuer`)}
                      type="text"
                      placeholder="e.g., Amazon Web Services"
                      className={`input ${errors.certifications?.[index]?.issuer ? 'input-error' : ''}`}
                    />
                    {errors.certifications?.[index]?.issuer && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.certifications[index]?.issuer?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Issue Date *</label>
                    <input
                      {...register(`certifications.${index}.issueDate`)}
                      type="month"
                      className={`input ${errors.certifications?.[index]?.issueDate ? 'input-error' : ''}`}
                    />
                    {errors.certifications?.[index]?.issueDate && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.certifications[index]?.issueDate?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="label">Expiry Date</label>
                    <input
                      {...register(`certifications.${index}.expiryDate`)}
                      type="month"
                      className="input"
                    />
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Leave blank if it doesn't expire
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Credential ID</label>
                    <input
                      {...register(`certifications.${index}.credentialId`)}
                      type="text"
                      placeholder="e.g., ABC123456"
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label">Credential URL</label>
                    <input
                      {...register(`certifications.${index}.credentialUrl`)}
                      type="url"
                      placeholder="https://verify.example.com/credential"
                      className={`input ${errors.certifications?.[index]?.credentialUrl ? 'input-error' : ''}`}
                    />
                    {errors.certifications?.[index]?.credentialUrl && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.certifications[index]?.credentialUrl?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addCertification}
              className="btn-outline w-full"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Another Certification
            </button>
          </>
        )}
      </form>

      {/* Tips */}
      <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-purple-900 dark:text-purple-100 mb-2">
          Certification tips:
        </h4>
        <ul className="text-sm text-purple-800 dark:text-purple-200 space-y-1">
          <li>• Include industry-recognized certifications</li>
          <li>• Add professional licenses if applicable</li>
          <li>• Include relevant awards and honors</li>
          <li>• Provide verification links when available</li>
        </ul>
      </div>
    </div>
  );
}
