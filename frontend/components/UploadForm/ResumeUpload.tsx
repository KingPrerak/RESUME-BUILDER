import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CloudArrowUpIcon, 
  DocumentIcon, 
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { apiClient, validateFileType, validateFileSize, formatFileSize } from '@/utils/api';
import { useResumeStore } from '@/store/resumeStore';
import { toast } from 'react-hot-toast';

const ALLOWED_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

interface UploadState {
  file: File | null;
  isUploading: boolean;
  uploadProgress: number;
  parseResult: any | null;
  error: string | null;
}

export default function ResumeUpload() {
  const { updateResumeData, setLoading } = useResumeStore();
  const [uploadState, setUploadState] = useState<UploadState>({
    file: null,
    isUploading: false,
    uploadProgress: 0,
    parseResult: null,
    error: null,
  });

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: any[]) => {
    // Handle rejected files
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors.some((e: any) => e.code === 'file-too-large')) {
        toast.error(`File too large. Maximum size is ${formatFileSize(MAX_SIZE)}`);
      } else if (rejection.errors.some((e: any) => e.code === 'file-invalid-type')) {
        toast.error('Invalid file type. Please upload PDF or DOCX files only.');
      } else {
        toast.error('File upload failed. Please try again.');
      }
      return;
    }

    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file
    if (!validateFileType(file, ALLOWED_TYPES)) {
      toast.error('Invalid file type. Please upload PDF or DOCX files only.');
      return;
    }

    if (!validateFileSize(file, MAX_SIZE / (1024 * 1024))) {
      toast.error(`File too large. Maximum size is ${formatFileSize(MAX_SIZE)}`);
      return;
    }

    setUploadState({
      file,
      isUploading: true,
      uploadProgress: 0,
      parseResult: null,
      error: null,
    });

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadState(prev => ({
          ...prev,
          uploadProgress: Math.min(prev.uploadProgress + 10, 90),
        }));
      }, 200);

      // Parse the resume
      const result = await apiClient.parseResume(file);

      clearInterval(progressInterval);

      if (result.success) {
        setUploadState(prev => ({
          ...prev,
          isUploading: false,
          uploadProgress: 100,
          parseResult: result.data,
          error: null,
        }));

        // Update resume store with parsed data
        if (result.data.resumeData) {
          updateResumeData(result.data.resumeData);
          toast.success('Resume parsed successfully!');
        }
      } else {
        throw new Error(result.error || 'Failed to parse resume');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadState(prev => ({
        ...prev,
        isUploading: false,
        uploadProgress: 0,
        parseResult: null,
        error: error instanceof Error ? error.message : 'Upload failed',
      }));
      toast.error('Failed to parse resume. Please try again.');
    }
  }, [updateResumeData]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
    },
    maxSize: MAX_SIZE,
    multiple: false,
  });

  const resetUpload = () => {
    setUploadState({
      file: null,
      isUploading: false,
      uploadProgress: 0,
      parseResult: null,
      error: null,
    });
  };

  const { file, isUploading, uploadProgress, parseResult, error } = uploadState;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Upload Your Resume
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Upload your existing resume and our AI will parse and optimize it for you.
        </p>
      </div>

      {/* Upload Area */}
      {!file && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          <input {...getInputProps()} />
          <CloudArrowUpIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {isDragActive ? 'Drop your resume here' : 'Upload your resume'}
          </h4>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Drag and drop your resume file here, or click to browse
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            <p>Supported formats: PDF, DOCX, DOC</p>
            <p>Maximum file size: {formatFileSize(MAX_SIZE)}</p>
          </div>
        </div>
      )}

      {/* Upload Progress */}
      <AnimatePresence>
        {file && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card"
          >
            <div className="card-body">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <DocumentIcon className="h-8 w-8 text-primary-600" />
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {file.name}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={resetUpload}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              {/* Progress Bar */}
              {isUploading && (
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-300">
                      Parsing resume...
                    </span>
                    <span className="text-gray-600 dark:text-gray-300">
                      {uploadProgress}%
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="flex items-center space-x-2 text-red-600 dark:text-red-400 mb-4">
                  <ExclamationTriangleIcon className="h-5 w-5" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* Success State */}
              {parseResult && !isUploading && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                    <CheckCircleIcon className="h-5 w-5" />
                    <span className="text-sm font-medium">Resume parsed successfully!</span>
                  </div>

                  {parseResult.validation && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                      <h5 className="font-medium text-gray-900 dark:text-white mb-2">
                        Parsing Results
                      </h5>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-300">Completion:</span>
                          <span className="ml-2 font-medium text-primary-600">
                            {parseResult.validation.completionPercentage}%
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-300">Status:</span>
                          <span className={`ml-2 font-medium ${
                            parseResult.validation.isValid 
                              ? 'text-green-600 dark:text-green-400' 
                              : 'text-yellow-600 dark:text-yellow-400'
                          }`}>
                            {parseResult.validation.isValid ? 'Valid' : 'Needs Review'}
                          </span>
                        </div>
                      </div>

                      {parseResult.validation.errors?.length > 0 && (
                        <div className="mt-3">
                          <h6 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                            Issues Found:
                          </h6>
                          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                            {parseResult.validation.errors.map((error: string, index: number) => (
                              <li key={index} className="flex items-start">
                                <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                {error}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => window.location.href = '/builder?mode=manual'}
                      className="btn-primary"
                    >
                      Review & Edit
                    </button>
                    <button
                      onClick={resetUpload}
                      className="btn-outline"
                    >
                      Upload Different File
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tips */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
          Tips for better parsing:
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• Use a well-formatted resume with clear sections</li>
          <li>• Avoid images, graphics, or complex layouts</li>
          <li>• Ensure text is selectable (not scanned images)</li>
          <li>• Use standard section headers (Experience, Education, Skills, etc.)</li>
        </ul>
      </div>
    </div>
  );
}
