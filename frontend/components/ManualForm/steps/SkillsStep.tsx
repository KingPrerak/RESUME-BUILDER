import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEffect, useState } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';

const schema = yup.object({
  skills: yup.array().of(yup.string().required()).min(1, 'At least one skill is required'),
});

type FormData = yup.InferType<typeof schema>;

const skillCategories = {
  'Programming Languages': ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin'],
  'Frontend': ['React', 'Angular', 'Vue.js', 'HTML', 'CSS', 'SCSS', 'Bootstrap', 'Tailwind CSS', 'jQuery'],
  'Backend': ['Node.js', 'Express', 'Django', 'Flask', 'Spring Boot', 'Laravel', 'Ruby on Rails', 'ASP.NET'],
  'Databases': ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Elasticsearch', 'SQLite', 'Oracle', 'SQL Server'],
  'Cloud & DevOps': ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'CI/CD', 'Terraform'],
  'Tools & Others': ['Git', 'GitHub', 'GitLab', 'Jira', 'Confluence', 'Figma', 'Adobe Creative Suite'],
  'Soft Skills': ['Leadership', 'Communication', 'Problem Solving', 'Team Collaboration', 'Project Management', 'Agile/Scrum'],
};

export default function SkillsStep() {
  const { resumeData, updateResumeData, markStepCompleted } = useResumeStore();
  const [newSkill, setNewSkill] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    Array.isArray(resumeData.skills)
      ? resumeData.skills.map(skill => typeof skill === 'string' ? skill : skill.name)
      : []
  );

  const {
    formState: { isValid },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      skills: selectedSkills,
    },
    mode: 'onChange',
  });

  // Auto-save form data
  useEffect(() => {
    updateResumeData({ skills: selectedSkills.map(skill => ({ name: skill })) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSkills]);

  // Mark step as completed when valid
  useEffect(() => {
    if (selectedSkills.length > 0) {
      markStepCompleted('skills');
    }
  }, [selectedSkills, markStepCompleted]);

  const addSkill = (skill: string) => {
    if (skill.trim() && !selectedSkills.includes(skill.trim())) {
      setSelectedSkills([...selectedSkills, skill.trim()]);
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSelectedSkills(selectedSkills.filter(skill => skill !== skillToRemove));
  };

  const handleAddCustomSkill = () => {
    if (newSkill.trim()) {
      addSkill(newSkill);
      setNewSkill('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomSkill();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          What are your key skills?
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Add skills that are relevant to your target position. Include both technical and soft skills.
        </p>
      </div>

      {/* Selected Skills */}
      {selectedSkills.length > 0 && (
        <div>
          <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
            Your Skills ({selectedSkills.length})
          </h4>
          <div className="flex flex-wrap gap-2 mb-6">
            {selectedSkills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200"
              >
                {skill}
                <button
                  onClick={() => removeSkill(skill)}
                  className="ml-2 text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-200"
                >
                  <XMarkIcon className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Add Custom Skill */}
      <div>
        <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
          Add Custom Skill
        </h4>
        <div className="flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a skill and press Enter"
            className="input flex-1"
          />
          <button
            onClick={handleAddCustomSkill}
            disabled={!newSkill.trim()}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Skill Categories */}
      <div>
        <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
          Or choose from common skills:
        </h4>
        <div className="space-y-4">
          {Object.entries(skillCategories).map(([category, skills]) => (
            <div key={category}>
              <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {category}
              </h5>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      onClick={() => isSelected ? removeSkill(skill) : addSkill(skill)}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                        isSelected
                          ? 'bg-primary-500 text-white border-primary-500'
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Validation Message */}
      {selectedSkills.length === 0 && (
        <div className="text-sm text-red-600 dark:text-red-400">
          Please add at least one skill.
        </div>
      )}

      {/* Tips */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
          Tips for adding skills:
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• Include skills mentioned in the job description</li>
          <li>• Balance technical and soft skills</li>
          <li>• Be honest about your skill level</li>
          <li>• Include relevant tools and technologies</li>
        </ul>
      </div>
    </div>
  );
}
