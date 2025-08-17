const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// Basic middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3002',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

// Basic resume generation endpoint (placeholder)
app.post('/api/resume/generate', (req, res) => {
  res.json({
    success: true,
    message: 'Resume generation endpoint - basic implementation',
    data: {
      id: 'sample-id',
      resumeJSON: req.body.userData || {},
      resumeHTML: '<html><body><h1>Generated Resume</h1><p>This is a basic implementation. Full AI features require OpenAI API key.</p></body></html>',
      optimizationNotes: ['Basic resume structure created', 'Add OpenAI API key for AI optimization'],
    },
  });
});

// Basic export endpoint (placeholder)
app.post('/api/export/pdf', (req, res) => {
  res.json({
    success: true,
    message: 'PDF export endpoint - basic implementation',
    data: {
      downloadUrl: '/api/export/download/sample.pdf',
      filename: 'resume.pdf',
      format: 'pdf',
      generatedAt: new Date().toISOString(),
    },
  });
});

// Basic upload endpoint (placeholder)
app.post('/api/upload/parse', (req, res) => {
  res.json({
    success: true,
    message: 'File upload endpoint - basic implementation',
    data: {
      filename: 'uploaded-resume.pdf',
      resumeData: {
        name: 'Sample User',
        contact: {
          email: 'sample@email.com',
          phone: '+1 (555) 123-4567',
        },
        summary: 'Experienced professional with expertise in various fields.',
      },
      validation: {
        isValid: true,
        errors: [],
        completionPercentage: 75,
      },
    },
  });
});

// Basic portfolio endpoint (placeholder)
app.post('/api/portfolio/fetch', (req, res) => {
  res.json({
    success: true,
    message: 'Portfolio fetch endpoint - basic implementation',
    data: {
      url: req.body.url,
      type: req.body.type || 'website',
      extractedData: {
        name: 'Portfolio User',
        skills: ['JavaScript', 'React', 'Node.js'],
        projects: [
          {
            name: 'Sample Project',
            description: 'A sample project from portfolio',
            techStack: ['React', 'Node.js'],
          },
        ],
      },
      metadata: {
        title: 'Portfolio',
        isPublic: true,
        scrapedAt: new Date().toISOString(),
      },
    },
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: 'Something went wrong on the server',
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⚡ CORS enabled for: ${process.env.CORS_ORIGIN || 'http://localhost:3002'}`);
});

module.exports = app;
