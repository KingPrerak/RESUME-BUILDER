import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  DocumentTextIcon, 
  CloudArrowUpIcon, 
  LinkIcon,
  SparklesIcon,
  CheckCircleIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import Layout from '@/components/Layout';

const features = [
  {
    icon: DocumentTextIcon,
    title: 'Manual Form Input',
    description: 'Step-by-step wizard to build your resume from scratch with guided prompts.',
  },
  {
    icon: CloudArrowUpIcon,
    title: 'Resume Upload',
    description: 'Upload your existing PDF or DOCX resume and let AI parse and optimize it.',
  },
  {
    icon: LinkIcon,
    title: 'Portfolio Integration',
    description: 'Connect your GitHub, LinkedIn, or personal website to auto-populate data.',
  },
  {
    icon: SparklesIcon,
    title: 'AI Optimization',
    description: 'Tailor your resume for specific job descriptions with ATS optimization.',
  },
];

const benefits = [
  'ATS-friendly formatting',
  'Job-specific keyword optimization',
  'Professional templates',
  'Real-time preview',
  'Multiple export formats',
  'Dark/Light mode support',
];

export default function Home() {
  const [selectedFeature, setSelectedFeature] = useState(0);

  return (
    <Layout>
      <Head>
        <title>AI Resume Builder - Create ATS-Optimized Resumes</title>
        <meta name="description" content="Build professional, ATS-optimized resumes tailored to specific job descriptions using AI technology." />
      </Head>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6"
            >
              Build Your Perfect Resume with{' '}
              <span className="text-gradient">AI Power</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto"
            >
              Create ATS-optimized resumes tailored to specific job descriptions. 
              Upload your existing resume, connect your portfolio, or start from scratch.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/builder" className="btn-primary btn-lg group">
                Start Building
                <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/preview" className="btn-outline btn-lg">
                View Examples
              </Link>
            </motion.div>
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-200 dark:bg-primary-900 rounded-full blur-3xl opacity-20"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-secondary-200 dark:bg-secondary-900 rounded-full blur-3xl opacity-20"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Three Ways to Build Your Resume
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Choose the method that works best for you. Our AI will optimize your resume regardless of how you start.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="card card-body text-center hover:shadow-medium transition-shadow cursor-pointer"
                onClick={() => setSelectedFeature(index)}
              >
                <div className={`mx-auto w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                  selectedFeature === index 
                    ? 'bg-primary-100 dark:bg-primary-900' 
                    : 'bg-gray-100 dark:bg-gray-700'
                }`}>
                  <feature.icon className={`h-6 w-6 ${
                    selectedFeature === index 
                      ? 'text-primary-600 dark:text-primary-400' 
                      : 'text-gray-600 dark:text-gray-400'
                  }`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Why Choose Our AI Resume Builder?
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
                Our advanced AI technology ensures your resume stands out to both ATS systems and human recruiters.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={benefit}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="flex items-center"
                  >
                    <CheckCircleIcon className="h-5 w-5 text-success-500 mr-3 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="card p-8 shadow-hard">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                  <div className="space-y-2 pt-4">
                    <div className="h-3 bg-primary-200 dark:bg-primary-800 rounded w-full"></div>
                    <div className="h-3 bg-primary-200 dark:bg-primary-800 rounded w-4/5"></div>
                    <div className="h-3 bg-primary-200 dark:bg-primary-800 rounded w-3/5"></div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                <SparklesIcon className="h-4 w-4 text-white" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Build Your Perfect Resume?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of professionals who have landed their dream jobs with our AI-powered resume builder.
          </p>
          <Link href="/builder" className="btn bg-white text-primary-600 hover:bg-gray-50 btn-lg">
            Get Started Now
          </Link>
        </div>
      </section>
    </Layout>
  );
}
