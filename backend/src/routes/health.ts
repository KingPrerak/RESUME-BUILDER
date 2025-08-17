import { Router, Request, Response } from 'express';
import { checkStorageHealth } from '../config/fileStorage';
import { HealthCheckResponse, HttpStatus } from '../../../shared/types/api';
import { AIResumeGenerator } from '../utils/aiResumeGenerator';

const router = Router();

// Health check endpoint
router.get('/', async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    
    // Check file storage connectivity
    const isStorageHealthy = await checkStorageHealth();
    
    const responseTime = Date.now() - startTime;
    
    const healthData: HealthCheckResponse = {
      success: true,
      data: {
        status: isStorageHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env['npm_package_version'] || '1.0.0',
        environment: process.env['NODE_ENV'] || 'development',
      },
    };

    // Add additional health metrics
    const additionalMetrics = {
      responseTime: `${responseTime}ms`,
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100,
        external: Math.round(process.memoryUsage().external / 1024 / 1024 * 100) / 100,
      },
      storage: {
        connected: isStorageHealthy,
      },
    };

    const statusCode = isStorageHealthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
    
    res.status(statusCode).json({
      ...healthData,
      metrics: additionalMetrics,
    });
  } catch (error) {
    console.error('Health check failed:', error);
    
    const errorResponse: HealthCheckResponse = {
      success: false,
      error: 'Health check failed',
      data: {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env['npm_package_version'] || '1.0.0',
        environment: process.env['NODE_ENV'] || 'development',
      },
    };
    
    res.status(HttpStatus.SERVICE_UNAVAILABLE).json(errorResponse);
  }
});

// Detailed health check with dependencies
router.get('/detailed', async (req: Request, res: Response) => {
  try {
    const checks = {
      storage: false,
      openai: false,
      filesystem: false,
    };

    // Check file storage
    checks.storage = await checkStorageHealth();

    // Check OpenAI API
    try {
      if (process.env['OPENAI_API_KEY']) {
        checks.openai = await AIResumeGenerator.checkAPIHealth();
      } else {
        checks.openai = false;
      }
    } catch (error) {
      checks.openai = false;
    }

    // Check filesystem (uploads directory)
    try {
      const fs = require('fs');
      const path = require('path');
      const uploadsDir = path.join(__dirname, '../../uploads');
      
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      // Test write access
      const testFile = path.join(uploadsDir, '.health-check');
      fs.writeFileSync(testFile, 'test');
      fs.unlinkSync(testFile);
      
      checks.filesystem = true;
    } catch (error) {
      checks.filesystem = false;
    }

    const allHealthy = Object.values(checks).every(check => check === true);
    const statusCode = allHealthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;

    res.status(statusCode).json({
      success: allHealthy,
      data: {
        status: allHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        checks,
        uptime: process.uptime(),
        version: process.env['npm_package_version'] || '1.0.0',
        environment: process.env['NODE_ENV'] || 'development',
      },
    });
  } catch (error) {
    console.error('Detailed health check failed:', error);
    
    res.status(HttpStatus.SERVICE_UNAVAILABLE).json({
      success: false,
      error: 'Detailed health check failed',
      data: {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env['npm_package_version'] || '1.0.0',
        environment: process.env['NODE_ENV'] || 'development',
      },
    });
  }
});

export default router;
