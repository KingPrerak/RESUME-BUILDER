import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest } from '../middleware/validation';
import { z } from 'zod';
import { ResumeExporter } from '../utils/exportResume';
import path from 'path';
import fs from 'fs';

const router = Router();

// Validation schemas
const exportResumeSchema = z.object({
  resumeData: z.object({
    name: z.string().min(1),
    contact: z.object({
      email: z.string().email(),
      phone: z.string().min(10),
    }),
    // Add other required fields as needed
  }),
  format: z.enum(['pdf', 'docx', 'json', 'html'], {
    errorMap: () => ({ message: 'Format must be pdf, docx, json, or html' }),
  }),
  template: z.string().optional(),
  options: z.object({
    includeMetadata: z.boolean().optional(),
    watermark: z.boolean().optional(),
    quality: z.enum(['low', 'medium', 'high']).optional(),
  }).optional(),
});

// POST /api/export/pdf - Export resume as PDF
router.post('/pdf',
  validateRequest({ body: exportResumeSchema.omit({ format: true }) }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { resumeData, template, options } = req.body;

      // Export resume as PDF
      const result = await ResumeExporter.exportToPDF(resumeData, { template, ...options });

      // Save the PDF file
      const downloadUrl = await ResumeExporter.saveFile(result.filename, result.buffer);

      res.json({
        success: true,
        message: 'PDF exported successfully',
        data: {
          downloadUrl,
          filename: result.filename,
          format: 'pdf',
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('PDF export error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to export PDF',
      });
    }
  }
);

// POST /api/export/docx - Export resume as DOCX
router.post('/docx',
  validateRequest({ body: exportResumeSchema.omit({ format: true }) }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { resumeData, template, options } = req.body;

      // For now, DOCX export is not implemented
      // This would require additional libraries like docx or officegen
      res.status(501).json({
        success: false,
        error: 'DOCX export not yet implemented',
        message: 'Please use PDF or HTML export for now',
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/export/json - Export resume as JSON
router.post('/json',
  validateRequest({ body: exportResumeSchema.omit({ format: true }) }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { resumeData } = req.body;

      // Export resume as JSON
      const result = ResumeExporter.exportToJSON(resumeData);

      res.json({
        success: true,
        data: {
          content: result.content,
          filename: result.filename,
          format: 'json',
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/export/html - Export resume as HTML
router.post('/html',
  validateRequest({ body: exportResumeSchema.omit({ format: true }) }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { resumeData, template } = req.body;

      // Export resume as HTML
      const result = ResumeExporter.exportToHTML(resumeData, { template });

      res.json({
        success: true,
        data: {
          content: result.content,
          filename: result.filename,
          format: 'html',
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/export/download/:filename - Download exported file
router.get('/download/:filename',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { filename } = req.params;
      const exportsDir = path.join(__dirname, '../../exports');
      const filePath = path.join(exportsDir, filename);

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: 'File not found',
        });
      }

      // Set appropriate headers based on file type
      const ext = path.extname(filename).toLowerCase();
      let contentType = 'application/octet-stream';

      switch (ext) {
        case '.pdf':
          contentType = 'application/pdf';
          break;
        case '.html':
          contentType = 'text/html';
          break;
        case '.json':
          contentType = 'application/json';
          break;
        case '.docx':
          contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          break;
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      // Stream file to client
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);

      // Clean up file after download (optional)
      fileStream.on('end', () => {
        setTimeout(() => {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }, 5000); // Delete after 5 seconds
      });

    } catch (error) {
      next(error);
    }
  }
);

// GET /api/export/templates - Get available templates
router.get('/templates',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          templates: [
            {
              id: 'modern',
              name: 'Modern',
              description: 'Clean and contemporary design',
              category: 'modern',
              preview: '/templates/modern-preview.png',
            },
            {
              id: 'classic',
              name: 'Classic',
              description: 'Traditional professional layout',
              category: 'classic',
              preview: '/templates/classic-preview.png',
            },
            {
              id: 'creative',
              name: 'Creative',
              description: 'Unique design for creative professionals',
              category: 'creative',
              preview: '/templates/creative-preview.png',
            },
            {
              id: 'minimal',
              name: 'Minimal',
              description: 'Simple and clean design',
              category: 'minimal',
              preview: '/templates/minimal-preview.png',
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
