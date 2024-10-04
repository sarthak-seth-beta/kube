import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { Database } from './database';
import { Logger } from '../shared/logger';
import { VerificationRoutes } from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;
const WORKER_ID = process.env.POD_NAME || process.env.HOSTNAME || 'local-worker';

const database = new Database(process.env.DB_PATH || './data/verification.db');
const logger = new Logger('verification-service', WORKER_ID);
const verificationRoutes = new VerificationRoutes(database, logger, WORKER_ID);

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  logger.info('Request received', {
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip
  });
  next();
});

app.use('/api', verificationRoutes.getRouter());

app.get('/', (req, res) => {
  res.json({
    service: 'verification-service',
    version: '1.0.0',
    workerId: WORKER_ID,
    timestamp: new Date().toISOString()
  });
});

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Server error', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  });

  res.status(500).json({
    success: false,
    status: 'invalid',
    message: 'Something went wrong',
    error: 'SERVER_ERROR',
    workerId: WORKER_ID,
    timestamp: new Date().toISOString()
  });
});

app.use('*', (req, res) => {
  logger.warn('Unknown route', { url: req.originalUrl, method: req.method });
  res.status(404).json({
    success: false,
    status: 'invalid',
    message: 'Not found',
    error: 'NOT_FOUND',
    workerId: WORKER_ID,
    timestamp: new Date().toISOString()
  });
});

process.on('SIGTERM', () => {
  logger.info('Shutting down');
  database.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('Shutting down');
  database.close();
  process.exit(0);
});

app.listen(PORT, () => {
  logger.info('Service started', {
    port: PORT,
    workerId: WORKER_ID,
    environment: process.env.NODE_ENV || 'development'
  });
});

export default app;
