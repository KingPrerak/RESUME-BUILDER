import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest } from '../middleware/validation';
import { z } from 'zod';
import { PortfolioScraper } from '../utils/fetchPortfolio';

const router = Router();

// Validation schemas
const fetchPortfolioSchema = z.object({
  url: z.string().url('Invalid URL format'),
  type: z.enum(['github', 'linkedin', 'website'], {
    errorMap: () => ({ message: 'Type must be github, linkedin, or website' }),
  }),
});

const validatePortfolioSchema = z.object({
  url: z.string().url('Invalid URL format'),
});

// POST /api/portfolio/fetch - Fetch portfolio data
router.post('/fetch',
  validateRequest({ body: fetchPortfolioSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { url, type } = req.body;

      // Fetch portfolio data using the scraper
      const portfolioData = await PortfolioScraper.fetchPortfolio(url, type);

      res.json({
        success: true,
        message: 'Portfolio data fetched successfully',
        data: portfolioData,
      });
    } catch (error) {
      console.error('Portfolio fetch error:', error);
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch portfolio data',
      });
    }
  }
);

// POST /api/portfolio/validate - Validate portfolio URL
router.post('/validate',
  validateRequest({ body: validatePortfolioSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { url } = req.body;

      // Basic URL validation and type detection
      let detectedType: string | null = null;
      
      if (url.includes('github.com')) {
        detectedType = 'github';
      } else if (url.includes('linkedin.com')) {
        detectedType = 'linkedin';
      } else {
        detectedType = 'website';
      }

      // Validate URL accessibility
      const validationResult = await PortfolioScraper.validateUrl(url);

      res.json({
        success: true,
        data: {
          url,
          isValid: validationResult.isValid,
          detectedType,
          error: validationResult.error,
          suggestions: validationResult.isValid ? [] : [
            'Check if the URL is correct and accessible',
            'Ensure the profile is public',
            'Try using the direct profile URL',
          ],
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/portfolio/supported-types - Get supported portfolio types
router.get('/supported-types',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          supportedTypes: [
            {
              type: 'github',
              name: 'GitHub',
              description: 'Extract repositories, contributions, and profile information',
              urlPattern: 'https://github.com/username',
              features: ['repositories', 'contributions', 'profile', 'languages'],
            },
            {
              type: 'linkedin',
              name: 'LinkedIn',
              description: 'Extract professional experience and education',
              urlPattern: 'https://linkedin.com/in/username',
              features: ['experience', 'education', 'skills', 'profile'],
            },
            {
              type: 'website',
              name: 'Personal Website',
              description: 'Extract general information from personal websites',
              urlPattern: 'https://yourwebsite.com',
              features: ['about', 'projects', 'contact', 'skills'],
            },
          ],
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
