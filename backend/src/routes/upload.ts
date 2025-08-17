import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { validateFile } from '../middleware/validation';
import { ResumeParser } from '../utils/parseResume';
import { validateResumeData } from '../../../shared/types/resumeSchema';

const router = Router();

// Helper function to calculate completion percentage
const getCompletionPercentage = (resumeData: any): number => {
  const requiredFields = ['name', 'contact.email', 'contact.phone', 'summary', 'skills', 'experience', 'education'];
  let completedFields = 0;

  if (resumeData.name?.trim()) completedFields++;
  if (resumeData.contact?.email?.trim()) completedFields++;
  if (resumeData.contact?.phone?.trim()) completedFields++;
  if (resumeData.summary?.trim()) completedFields++;
  if (resumeData.skills?.length) completedFields++;
  if (resumeData.experience?.length) completedFields++;
  if (resumeData.education?.length) completedFields++;

  return Math.round((completedFields / requiredFields.length) * 100);
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `resume-${uniqueSuffix}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and DOCX files are allowed.'));
    }
  },
});

// POST /api/upload/parse - Parse uploaded resume file
router.post('/parse',
  upload.single('resume'),
  validateFile([
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
  ]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded',
        });
      }

      // Parse the uploaded file
      const filePath = req.file.path;

      try {
        const parsedData = await ResumeParser.parseFile(filePath, req.file.originalname);

        // Validate the extracted data
        const validationResult = validateResumeData(parsedData.extractedData);

        res.json({
          success: true,
          message: 'File parsed successfully',
          data: {
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimetype: req.file.mimetype,
            uploadedAt: new Date().toISOString(),
            parsedText: parsedData.text,
            metadata: parsedData.metadata,
            resumeData: parsedData.extractedData,
            validation: {
              isValid: validationResult.success,
              errors: validationResult.errors || [],
              completionPercentage: getCompletionPercentage(parsedData.extractedData),
            },
          },
        });

        // Clean up the uploaded file after processing
        setTimeout(() => {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }, 5000); // Delete after 5 seconds

      } catch (parseError) {
        console.error('Error parsing file:', parseError);

        // Clean up the uploaded file on error
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        res.status(400).json({
          success: false,
          error: `Failed to parse resume: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`,
          data: {
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimetype: req.file.mimetype,
            uploadedAt: new Date().toISOString(),
          },
        });
      }
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/upload/file - Generic file upload
router.post('/file',
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded',
        });
      }

      res.json({
        success: true,
        message: 'File uploaded successfully',
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          uploadedAt: new Date().toISOString(),
          url: `/uploads/${req.file.filename}`,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/upload/file/:filename - Get uploaded file
router.get('/file/:filename',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(__dirname, '../../uploads', filename);
      
      // Check if file exists
      const fs = require('fs');
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: 'File not found',
        });
      }

      // Send file
      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/upload/file/:filename - Delete uploaded file
router.delete('/file/:filename',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(__dirname, '../../uploads', filename);
      
      // Check if file exists
      const fs = require('fs');
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: 'File not found',
        });
      }

      // Delete file
      fs.unlinkSync(filePath);

      res.json({
        success: true,
        message: 'File deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
