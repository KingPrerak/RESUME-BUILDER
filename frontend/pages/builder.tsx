import Head from 'next/head';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DocumentTextIcon,
  CloudArrowUpIcon,
  LinkIcon
} from '@heroicons/react/24/outline';
import Layout from '@/components/Layout';
import FormWizard from '@/components/ManualForm/FormWizard';
import ResumeUpload from '@/components/UploadForm/ResumeUpload';
import PortfolioInput from '@/components/PortfolioForm/PortfolioInput';
import { InputMode } from '@/types/resumeSchema';

const inputModes = [
  {
    id: 'manual' as InputMode,
    title: 'Manual Form Input',
    description: 'Build your resume step-by-step with our guided wizard',
    icon: DocumentTextIcon,
    features: ['Step-by-step guidance', 'Form validation', 'Real-time preview'],
  },
  {
    id: 'upload' as InputMode,
    title: 'Upload Resume',
    description: 'Upload your existing PDF or DOCX resume for AI optimization',
    icon: CloudArrowUpIcon,
    features: ['PDF/DOCX support', 'Automatic parsing', 'Data extraction'],
  },
  {
    id: 'portfolio' as InputMode,
    title: 'Portfolio Link',
    description: 'Connect your GitHub, LinkedIn, or personal website',
    icon: LinkIcon,
    features: ['GitHub integration', 'LinkedIn parsing', 'Website scraping'],
  },
];

export default function Builder() {
  const [selectedMode, setSelectedMode] = useState<InputMode | null>(null);

  const handleModeSelect = (mode: InputMode) => {
    setSelectedMode(mode);
    setShowComponent(mode);
  };

  const [showComponent, setShowComponent] = useState<InputMode | null>(null);

  // Render the selected component
  if (showComponent === 'manual') {
    return <FormWizard />;
  }

  if (showComponent === 'upload') {
    return (
      <Layout title="Upload Resume - AI Resume Builder">
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <button
                onClick={() => setShowComponent(null)}
                className="text-primary-600 hover:text-primary-700 text-sm mb-4"
              >
                ← Back to options
              </button>
            </div>
            <ResumeUpload />
          </div>
        </div>
      </Layout>
    );
  }

  if (showComponent === 'portfolio') {
    return (
      <Layout title="Import Portfolio - AI Resume Builder">
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <button
                onClick={() => setShowComponent(null)}
                className="text-primary-600 hover:text-primary-700 text-sm mb-4"
              >
                ← Back to options
              </button>
            </div>
            <PortfolioInput />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Resume Builder - AI Resume Builder">
      <Head>
        <meta name="description" content="Build your professional resume using our AI-powered tools. Choose from manual input, file upload, or portfolio integration." />
      </Head>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4"
            >
              How would you like to build your resume?
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto"
            >
              Choose the method that works best for you. Our AI will optimize your resume regardless of how you start.
            </motion.p>
          </div>

          {/* Input Mode Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {inputModes.map((mode, index) => (
              <motion.div
                key={mode.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`card cursor-pointer transition-all duration-200 hover:shadow-medium ${
                  selectedMode === mode.id 
                    ? 'ring-2 ring-primary-500 shadow-medium' 
                    : 'hover:ring-1 hover:ring-primary-300'
                }`}
                onClick={() => handleModeSelect(mode.id)}
              >
                <div className="card-body text-center">
                  <div className={`mx-auto w-16 h-16 rounded-lg flex items-center justify-center mb-6 ${
                    selectedMode === mode.id 
                      ? 'bg-primary-100 dark:bg-primary-900' 
                      : 'bg-gray-100 dark:bg-gray-700'
                  }`}>
                    <mode.icon className={`h-8 w-8 ${
                      selectedMode === mode.id 
                        ? 'text-primary-600 dark:text-primary-400' 
                        : 'text-gray-600 dark:text-gray-400'
                    }`} />
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {mode.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {mode.description}
                  </p>
                  
                  <ul className="space-y-2">
                    {mode.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <div className="w-1.5 h-1.5 bg-primary-500 rounded-full mr-2"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Continue Button */}
          {selectedMode && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <button
                onClick={() => handleModeSelect(selectedMode)}
                className="btn-primary btn-lg"
              >
                Continue with {inputModes.find(m => m.id === selectedMode)?.title}
              </button>
            </motion.div>
          )}

          {/* Help Section */}
          <div className="mt-16 text-center">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Need Help Choosing?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="text-center">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">New to Resume Building?</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Start with <strong>Manual Form Input</strong> for guided assistance
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">Have an Existing Resume?</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Use <strong>Upload Resume</strong> to optimize your current resume
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">Active Online Presence?</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Try <strong>Portfolio Link</strong> to auto-populate from your profiles
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
