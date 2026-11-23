import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { prisma } from './db.js';
import { authenticateSession } from './middleware/auth.js';
import { authRouter } from './routes/auth.js';
import { clientsRouter } from './routes/clients.js';
import { dataCollectionRouter } from './routes/dataCollection.js';
import { credentialsRouter } from './routes/credentials.js';
import { checklistsRouter } from './routes/checklists.js';
import { dashboardRouter } from './routes/dashboard.js';
import { networkPathsRouter } from './routes/networkPaths.js';
import { knowledgeRouter } from './routes/knowledge.js';
import { adminRouter } from './routes/admin.js';

const app = express();

// Trust proxy for secure cookies behind reverse proxies if applicable
app.set('trust proxy', 1);

// Middleware
app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Global session authentication (attaches req.user if session valid)
app.use(authenticateSession);

// Health check endpoint
app.get('/api/health', async (req: Request, res: Response) => {
  try {
    // Verify database connectivity
    await prisma.$queryRaw`SELECT 1 as healthy`;

    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: config.appTimezone,
      dateStyle: 'full',
      timeStyle: 'long',
    });

    res.json({
      status: 'healthy',
      app: 'IT Support Hub API',
      timestampUtc: now.toISOString(),
      timestampLocal: formatter.format(now),
      timezone: config.appTimezone,
      database: 'connected (Microsoft SQL Server)',
    });
  } catch (error) {
    console.error('Health check database error:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: 'Database connection failed',
      database: 'disconnected',
    });
  }
});

// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/clients', clientsRouter);
app.use('/api', dataCollectionRouter);
app.use('/api', credentialsRouter);
app.use('/api', checklistsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api', networkPathsRouter);
app.use('/api/knowledge', knowledgeRouter);
app.use('/api', adminRouter);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: 'INTERNAL_SERVER_ERROR',
    message: config.isProd ? 'An internal server error occurred.' : err.message,
  });
});

// Start Server
const server = app.listen(config.port, () => {
  console.log(`🚀 IT Support Hub Server listening on http://localhost:${config.port}`);
  console.log(`   Timezone: ${config.appTimezone}`);
  console.log(`   Client Origin: ${config.clientOrigin}`);
});

// Graceful shutdown handling
const shutdown = async (signal: string) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    console.log('HTTP server and Prisma connections closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default app;
