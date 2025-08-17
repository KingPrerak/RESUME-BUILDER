import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest, commonSchemas } from '../middleware/validation';
import { z } from 'zod';
import { AIResumeGenerator } from '../utils/aiResumeGenerator';
import { saveResume, getResumeById, getAllResumes, deleteResume } from '../config/fileStorage';

const router = Router();

// Validation schemas
const generateResumeSchema = z.object({
  userData: z.object({
    name: z.string().min(1),
    contact: z.object({
      email: z.string().email(),
      phone: z.string().min(10),
      location: z.string().optional(),
      linkedin: z.string().url().optional(),
      github: z.string().url().optional(),
      portfolio: z.string().url().optional(),
    }),
    summary: z.string().min(50),
    skills: z.array(z.string()).min(1),
    experience: z.array(z.object({
      company: z.string().min(1),
      role: z.string().min(1),
      startDate: z.string(),
      endDate: z.string().optional(),
      achievements: z.array(z.string()).min(1),
    })).min(1),
    education: z.array(z.object({
      institution: z.string().min(1),
      degree: z.string().min(1),
      startDate: z.string(),
      endDate: z.string(),
    })).min(1),
    projects: z.array(z.object({
      name: z.string().min(1),
      description: z.string().min(1),
      link: z.string().url().optional(),
      techStack: z.array(z.string()).optional(),
    })).optional(),
  }),
  jobDescription: z.string().min(50),
  preferences: z.object({
    template: z.string().optional(),
    colorScheme: z.string().optional(),
    includePhoto: z.boolean().optional(),
  }).optional(),
});

// POST /api/resume/generate - Generate AI-optimized resume
router.post('/generate', 
  validateRequest({ body: generateResumeSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userData, jobDescription, preferences } = req.body;

      // Generate AI-optimized resume
      const aiResponse = await AIResumeGenerator.generateResume({
        userData,
        jobDescription,
        preferences,
      });

      // Save the generated resume to file storage
      const resumeData = {
        ...aiResponse.resumeJSON,
        metadata: {
          generatedFrom: 'manual',
          jobDescription,
          aiOptimized: true,
        },
      };

      const savedResume = await saveResume(resumeData);

      res.json({
        success: true,
        message: 'Resume generated successfully',
        data: {
          id: savedResume.id,
          resumeJSON: aiResponse.resumeJSON,
          resumeHTML: aiResponse.resumeHTML,
          optimizationNotes: aiResponse.optimizationNotes,
        },
      });
    } catch (error) {
      console.error('Resume generation error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate resume',
      });
    }
  }
);

// GET /api/resume/:id - Get resume by ID
router.get('/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Resume ID is required',
        });
      }

      const resume = await getResumeById(id);

      if (!resume) {
        return res.status(404).json({
          success: false,
          error: 'Resume not found',
        });
      }

      res.json({
        success: true,
        data: resume,
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/resume/save - Save resume
router.post('/save',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resumeData = req.body;
      const savedResume = await saveResume(resumeData);

      res.json({
        success: true,
        message: 'Resume saved successfully',
        data: savedResume,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/resume - List user's resumes
router.get('/',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt((req.query.page as string) || '1') || 1;
      const limit = parseInt((req.query.limit as string) || '10') || 10;
      const offset = (page - 1) * limit;

      const allResumes = await getAllResumes();
      const total = allResumes.length;
      const resumes = allResumes.slice(offset, offset + limit);
      const totalPages = Math.ceil(total / limit);

      res.json({
        success: true,
        data: resumes,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/resume/:id - Delete resume
router.delete('/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Resume ID is required',
        });
      }

      const deleted = await deleteResume(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Resume not found',
        });
      }

      res.json({
        success: true,
        message: 'Resume deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/resume/suggestions - Get AI suggestions for resume improvement
router.post('/suggestions',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userData, jobDescription } = req.body;

      if (!jobDescription) {
        return res.status(400).json({
          success: false,
          error: 'Job description is required',
        });
      }

      const suggestions = await AIResumeGenerator.generateSuggestions(userData, jobDescription);

      res.json({
        success: true,
        data: {
          suggestions,
        },
      });
    } catch (error) {
      console.error('Suggestions generation error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate suggestions',
      });
    }
  }
);

// POST /api/resume/analyze-job - Analyze job description
router.post('/analyze-job',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { jobDescription } = req.body;

      if (!jobDescription) {
        return res.status(400).json({
          success: false,
          error: 'Job description is required',
        });
      }

      const analysis = await AIResumeGenerator.analyzeJobDescription(jobDescription);

      res.json({
        success: true,
        data: analysis,
      });
    } catch (error) {
      console.error('Job analysis error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to analyze job description',
      });
    }
  }
);

export default router;
