import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { initializeStorage, saveResume, getAllResumes, getResumeById, deleteResume } from './config/fileStorage';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env['PORT'] || 5000;

// CORS configuration
app.use(cors({
  origin: process.env['CORS_ORIGIN'] || 'http://localhost:3002',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    res.json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: '1.0.0',
        environment: process.env['NODE_ENV'] || 'development',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Health check failed',
    });
  }
});

// Resume routes
app.post('/api/resume/generate', async (req, res) => {
  try {
    const { userData, jobDescription } = req.body;

    // For now, just save the user data as a resume
    const resumeData = {
      ...userData,
      metadata: {
        generatedFrom: 'manual',
        jobDescription,
        aiOptimized: false, // Set to false since we're not using AI for now
      },
    };

    const savedResume = await saveResume(resumeData);

    res.json({
      success: true,
      message: 'Resume generated successfully',
      data: {
        id: savedResume.id,
        resumeJSON: savedResume,
        resumeHTML: '<div>Resume HTML will be generated here</div>',
        optimizationNotes: ['Resume saved successfully'],
      },
    });
  } catch (error) {
    console.error('Resume generation error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate resume',
    });
  }
});

app.get('/api/resume/:id', async (req, res) => {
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

    return res.json({
      success: true,
      data: resume,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get resume',
    });
  }
});

app.post('/api/resume/save', async (req, res) => {
  try {
    const resumeData = req.body;
    const savedResume = await saveResume(resumeData);

    res.json({
      success: true,
      message: 'Resume saved successfully',
      data: savedResume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save resume',
    });
  }
});

app.get('/api/resume', async (req, res) => {
  try {
    const page = parseInt((req.query['page'] as string) || '1') || 1;
    const limit = parseInt((req.query['limit'] as string) || '10') || 10;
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
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to list resumes',
    });
  }
});

app.delete('/api/resume/:id', async (req, res) => {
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

    return res.json({
      success: true,
      message: 'Resume deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete resume',
    });
  }
});

// Upload endpoint (simplified)
app.post('/api/upload/resume', async (_req, res) => {
  try {
    res.json({
      success: true,
      message: 'Upload endpoint - to be implemented',
      data: { id: 'placeholder-id' },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Upload failed',
    });
  }
});

// Portfolio endpoint (simplified)
app.post('/api/portfolio/fetch', async (_req, res) => {
  try {
    res.json({
      success: true,
      message: 'Portfolio fetch endpoint - to be implemented',
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Portfolio fetch failed',
    });
  }
});

// Export endpoint (simplified)
app.post('/api/export/pdf', async (_req, res) => {
  try {
    res.json({
      success: true,
      message: 'PDF export endpoint - to be implemented',
      data: { downloadUrl: '/placeholder.pdf' },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'PDF export failed',
    });
  }
});

// Root endpoint
app.get('/', (_req, res) => {
  res.json({
    message: 'AI Resume Builder API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use('*', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// Error handler
app.use((error: any, _req: any, res: any, _next: any) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

// Start server
const startServer = async () => {
  try {
    // Initialize file storage
    await initializeStorage();
    console.log('File storage initialized successfully');

    // Start HTTP server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env['NODE_ENV'] || 'development'}`);
      console.log(`API URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;
