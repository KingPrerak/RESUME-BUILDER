import Head from 'next/head';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  EyeIcon,
  DocumentArrowDownIcon,
  ShareIcon,
  PrinterIcon
} from '@heroicons/react/24/outline';
import Layout from '@/components/Layout';
import ResumeRenderer from '@/components/ResumePreview/ResumeRenderer';
import { useResumeStore } from '@/store/resumeStore';
import { apiClient } from '@/utils/api';
import { toast } from 'react-hot-toast';



export default function Preview() {
  const { resumeData, generatedResume } = useResumeStore();
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [isExporting, setIsExporting] = useState(false);

  const templates = [
    { id: 'modern', name: 'Modern', description: 'Clean and contemporary' },
    { id: 'classic', name: 'Classic', description: 'Traditional professional' },
    { id: 'creative', name: 'Creative', description: 'Unique and eye-catching' },
    { id: 'minimal', name: 'Minimal', description: 'Simple and elegant' },
  ];

  // Use generated resume if available, otherwise use current resume data
  const displayResumeData = generatedResume?.resumeJSON || resumeData;

  const handleExport = async (format: string) => {
    if (!displayResumeData || !displayResumeData.name) {
      toast.error('No resume data to export');
      return;
    }

    setIsExporting(true);
    try {
      let response;
      const exportData = {
        resumeData: displayResumeData,
        template: selectedTemplate,
        options: {
          includeMetadata: true,
          quality: 'high' as const,
        },
      };

      switch (format) {
        case 'pdf':
          response = await apiClient.exportToPDF(exportData);
          break;
        case 'docx':
          response = await apiClient.exportToDOCX(exportData);
          break;
        case 'json':
          response = await apiClient.exportToJSON(exportData);
          break;
        case 'html':
          response = await apiClient.exportToHTML(exportData);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }

      if (response.success && response.data) {
        if (format === 'json' || format === 'html') {
          // For JSON and HTML, create a download link
          const blob = new Blob([response.data.content], {
            type: format === 'json' ? 'application/json' : 'text/html'
          });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = response.data.filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        } else {
          // For PDF and DOCX, use the download URL
          if (response.data.downloadUrl) {
            window.open(response.data.downloadUrl, '_blank');
          }
        }
        toast.success(`Resume exported as ${format.toUpperCase()}`);
      } else {
        throw new Error(response.error || 'Export failed');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error(`Failed to export as ${format.toUpperCase()}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Layout title="Resume Preview - AI Resume Builder">
      <Head>
        <meta name="description" content="Preview your AI-generated resume with different templates and export options." />
      </Head>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Resume Preview
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  Preview your resume and choose from different templates
                </p>
              </div>
              
              <div className="mt-4 lg:mt-0 flex flex-wrap gap-3">
                <button
                  onClick={() => handleExport('pdf')}
                  disabled={isExporting}
                  className="btn-primary btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                  {isExporting ? 'Exporting...' : 'Export PDF'}
                </button>
                <button
                  onClick={() => handleExport('docx')}
                  disabled={isExporting}
                  className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                  Export DOCX
                </button>
                <button
                  onClick={() => handleExport('json')}
                  disabled={isExporting}
                  className="btn-ghost btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                  Export JSON
                </button>
                <button
                  onClick={() => window.print()}
                  className="btn-ghost btn-sm"
                >
                  <PrinterIcon className="h-4 w-4 mr-2" />
                  Print
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Template Selector */}
            <div className="lg:col-span-1">
              <div className="card">
                <div className="card-header">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Templates
                  </h2>
                </div>
                <div className="card-body space-y-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        selectedTemplate === template.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-gray-200 dark:border-gray-600 hover:border-primary-300'
                      }`}
                    >
                      <div className="font-medium text-gray-900 dark:text-white">
                        {template.name}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {template.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Resume Preview */}
            <div className="lg:col-span-3">
              <motion.div
                key={selectedTemplate}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="card"
              >
                <div className="card-body">
                  {/* Resume Content */}
                  {displayResumeData && displayResumeData.name ? (
                    <ResumeRenderer
                      resumeData={displayResumeData as any}
                      template={selectedTemplate}
                      className="p-8 print:p-0 print:shadow-none"
                    />
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-gray-500 dark:text-gray-400 mb-4">
                        No resume data available for preview
                      </p>
                      <button
                        onClick={() => window.location.href = '/builder'}
                        className="btn-primary"
                      >
                        Create Resume
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
