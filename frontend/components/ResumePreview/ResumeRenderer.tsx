import { Resume } from '@/types/resumeSchema';
import { motion } from 'framer-motion';

interface ResumeRendererProps {
  resumeData: Resume;
  template?: string;
  className?: string;
}

export default function ResumeRenderer({ 
  resumeData, 
  template = 'modern',
  className = '' 
}: ResumeRendererProps) {
  
  const renderModernTemplate = () => (
    <div className={`max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg print:shadow-none ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-8 print:bg-primary-600">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold mb-3">
            {resumeData.name}
          </h1>
          <div className="flex flex-wrap justify-center gap-4 text-sm lg:text-base opacity-90">
            {resumeData.contact.email && <span>{resumeData.contact.email}</span>}
            {resumeData.contact.phone && <span>{resumeData.contact.phone}</span>}
            {resumeData.contact.location && <span>{resumeData.contact.location}</span>}
          </div>
          {(resumeData.contact.linkedin || resumeData.contact.github || resumeData.contact.portfolio) && (
            <div className="flex flex-wrap justify-center gap-4 mt-2 text-sm">
              {resumeData.contact.linkedin && (
                <a href={resumeData.contact.linkedin} className="hover:underline">
                  LinkedIn
                </a>
              )}
              {resumeData.contact.github && (
                <a href={resumeData.contact.github} className="hover:underline">
                  GitHub
                </a>
              )}
              {resumeData.contact.portfolio && (
                <a href={resumeData.contact.portfolio} className="hover:underline">
                  Portfolio
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Summary */}
        {resumeData.summary && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 pb-1 border-b-2 border-primary-600">
              Professional Summary
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {resumeData.summary}
            </p>
          </section>
        )}

        {/* Skills */}
        {resumeData.skills && resumeData.skills.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 pb-1 border-b-2 border-primary-600">
              Technical Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {resumeData.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded-full text-sm font-medium"
                >
                  {typeof skill === 'string' ? skill : skill.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {resumeData.experience && resumeData.experience.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 pb-1 border-b-2 border-primary-600">
              Professional Experience
            </h2>
            <div className="space-y-6">
              {resumeData.experience.map((exp, index) => (
                <div key={index} className="relative pl-6 border-l-2 border-gray-200 dark:border-gray-600">
                  <div className="absolute w-3 h-3 bg-primary-600 rounded-full -left-2 top-1"></div>
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start mb-2">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {exp.position}
                      </h3>
                      <p className="text-primary-600 dark:text-primary-400 font-medium">
                        {exp.company}
                      </p>
                      {exp.location && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {exp.location}
                        </p>
                      )}
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 lg:text-right">
                      {exp.startDate} - {exp.endDate || 'Present'}
                    </span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300 ml-4">
                    {exp.achievements?.map((achievement, achIndex) => (
                      <li key={achIndex} className="leading-relaxed">
                        {achievement}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {resumeData.education && resumeData.education.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 pb-1 border-b-2 border-primary-600">
              Education
            </h2>
            <div className="space-y-4">
              {resumeData.education.map((edu, index) => (
                <div key={index} className="flex flex-col lg:flex-row lg:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {edu.degree}
                    </h3>
                    <p className="text-primary-600 dark:text-primary-400 font-medium">
                      {edu.institution}
                    </p>
                    {edu.location && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {edu.location}
                      </p>
                    )}
                    {edu.gpa && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        GPA: {edu.gpa}
                      </p>
                    )}
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 lg:text-right">
                    {edu.startDate} - {edu.endDate}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {resumeData.projects && resumeData.projects.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 pb-1 border-b-2 border-primary-600">
              Notable Projects
            </h2>
            <div className="space-y-4">
              {resumeData.projects.map((project, index) => (
                <div key={index}>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {project.name}
                    </h3>
                    {project.url && (
                      <a
                        href={project.url}
                        className="text-primary-600 dark:text-primary-400 hover:underline text-sm"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Project
                      </a>
                    )}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-2 leading-relaxed">
                    {project.description}
                  </p>
                  {project.technologies && project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech, techIndex) => (
                        <span
                          key={techIndex}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {resumeData.certifications && resumeData.certifications.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 pb-1 border-b-2 border-primary-600">
              Certifications
            </h2>
            <div className="space-y-3">
              {resumeData.certifications.map((cert, index) => (
                <div key={index} className="flex flex-col lg:flex-row lg:justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {cert.name}
                    </h3>
                    <p className="text-primary-600 dark:text-primary-400">
                      {cert.issuer}
                    </p>
                    {cert.credentialId && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        ID: {cert.credentialId}
                      </p>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 lg:text-right">
                    <p>{cert.date}</p>
                    {cert.expiryDate && <p>Expires: {cert.expiryDate}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );

  const renderClassicTemplate = () => (
    <div className={`max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg print:shadow-none ${className}`}>
      {/* Header */}
      <div className="border-b-4 border-gray-800 dark:border-gray-200 p-8">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            {resumeData.name}
          </h1>
          <div className="flex flex-wrap justify-center gap-4 text-gray-600 dark:text-gray-300">
            {resumeData.contact.email && <span>{resumeData.contact.email}</span>}
            {resumeData.contact.phone && <span>{resumeData.contact.phone}</span>}
            {resumeData.contact.location && <span>{resumeData.contact.location}</span>}
          </div>
        </div>
      </div>

      <div className="p-8 space-y-6">
        {/* Summary */}
        {resumeData.summary && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2 uppercase tracking-wide border-b border-gray-300 dark:border-gray-600 pb-1">
              Summary
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {resumeData.summary}
            </p>
          </section>
        )}

        {/* Experience */}
        {resumeData.experience && resumeData.experience.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wide border-b border-gray-300 dark:border-gray-600 pb-1">
              Experience
            </h2>
            <div className="space-y-4">
              {resumeData.experience.map((exp, index) => (
                <div key={index}>
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">
                        {exp.position}
                      </h3>
                      <p className="text-gray-700 dark:text-gray-300">
                        {exp.company}
                      </p>
                    </div>
                    <span className="text-gray-600 dark:text-gray-400 text-sm">
                      {exp.startDate} - {exp.endDate || 'Present'}
                    </span>
                  </div>
                  <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                    {exp.achievements?.map((achievement, achIndex) => (
                      <li key={achIndex}>{achievement}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {resumeData.education && resumeData.education.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wide border-b border-gray-300 dark:border-gray-600 pb-1">
              Education
            </h2>
            <div className="space-y-2">
              {resumeData.education.map((edu, index) => (
                <div key={index} className="flex justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {edu.degree}
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {edu.institution}
                    </p>
                  </div>
                  <span className="text-gray-600 dark:text-gray-400 text-sm">
                    {edu.startDate} - {edu.endDate}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {resumeData.skills && resumeData.skills.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wide border-b border-gray-300 dark:border-gray-600 pb-1">
              Skills
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {resumeData.skills.join(' • ')}
            </p>
          </section>
        )}
      </div>
    </div>
  );

  // Template selection
  switch (template) {
    case 'classic':
      return renderClassicTemplate();
    case 'modern':
    default:
      return renderModernTemplate();
  }
}
