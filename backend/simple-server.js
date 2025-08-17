const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Data storage setup
const DATA_DIR = path.join(__dirname, 'data');
const RESUMES_FILE = path.join(DATA_DIR, 'resumes.json');

// Initialize storage
const initializeStorage = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    try {
      await fs.access(RESUMES_FILE);
    } catch {
      await fs.writeFile(RESUMES_FILE, JSON.stringify([], null, 2));
    }
    
    console.log('File storage initialized successfully');
  } catch (error) {
    console.error('Failed to initialize file storage:', error);
    throw error;
  }
};

// Storage functions
const readJsonFile = async (filePath) => {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return [];
  }
};

const writeJsonFile = async (filePath, data) => {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing file ${filePath}:`, error);
    throw error;
  }
};

const getAllResumes = async () => {
  return await readJsonFile(RESUMES_FILE);
};

const getResumeById = async (id) => {
  const resumes = await getAllResumes();
  return resumes.find(resume => resume.id === id) || null;
};

const saveResume = async (resumeData) => {
  const resumes = await getAllResumes();
  const id = resumeData.id || generateId();
  const timestamp = new Date().toISOString();
  
  const resume = {
    ...resumeData,
    id,
    createdAt: resumeData.createdAt || timestamp,
    updatedAt: timestamp,
  };
  
  const existingIndex = resumes.findIndex(r => r.id === id);
  if (existingIndex >= 0) {
    resumes[existingIndex] = resume;
  } else {
    resumes.push(resume);
  }
  
  await writeJsonFile(RESUMES_FILE, resumes);
  return resume;
};

const deleteResume = async (id) => {
  const resumes = await getAllResumes();
  const filteredResumes = resumes.filter(resume => resume.id !== id);
  
  if (filteredResumes.length === resumes.length) {
    return false;
  }
  
  await writeJsonFile(RESUMES_FILE, filteredResumes);
  return true;
};

const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3002',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.get('/api/health', async (req, res) => {
  try {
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
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Health check failed',
    });
  }
});

app.post('/api/resume/generate', async (req, res) => {
  try {
    const { userData, jobDescription } = req.body;

    const resumeData = {
      ...userData,
      metadata: {
        generatedFrom: 'manual',
        jobDescription,
        aiOptimized: false,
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
      error: error.message || 'Failed to generate resume',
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
      error: error.message || 'Failed to get resume',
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
      error: error.message || 'Failed to save resume',
    });
  }
});

app.get('/api/resume', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1') || 1;
    const limit = parseInt(req.query.limit || '10') || 10;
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
      error: error.message || 'Failed to list resumes',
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
      error: error.message || 'Failed to delete resume',
    });
  }
});

// Placeholder endpoints
app.post('/api/upload/resume', async (req, res) => {
  res.json({
    success: true,
    message: 'Upload endpoint - to be implemented',
    data: { id: 'placeholder-id' },
  });
});

app.post('/api/upload/parse', async (req, res) => {
  res.json({
    success: true,
    message: 'Parse endpoint - to be implemented',
    data: {
      resumeData: {
        name: '',
        contact: { email: '', phone: '' },
        summary: '',
        skills: [],
        experience: [],
        education: []
      }
    },
  });
});

app.post('/api/portfolio/fetch', async (req, res) => {
  res.json({
    success: true,
    message: 'Portfolio fetch endpoint - to be implemented',
    data: {},
  });
});

app.post('/api/portfolio/validate', async (req, res) => {
  res.json({
    success: true,
    message: 'Portfolio validation endpoint - to be implemented',
    data: { isValid: true },
  });
});

app.post('/api/export/pdf', async (req, res) => {
  res.json({
    success: true,
    message: 'PDF export endpoint - to be implemented',
    data: { downloadUrl: '/placeholder.pdf' },
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'AI Resume Builder API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

// Start server
const startServer = async () => {
  try {
    await initializeStorage();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`API URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
