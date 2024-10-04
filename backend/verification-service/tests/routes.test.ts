import request from 'supertest';
import express from 'express';
import { Database } from '../src/database';
import { Logger } from '../src/logger';
import { VerificationRoutes } from '../src/routes';
import fs from 'fs';

describe('VerificationRoutes', () => {
  let app: express.Application;
  let database: Database;
  let logger: Logger;
  let routes: VerificationRoutes;
  const testDbPath = './test-routes-verification.db';

  beforeEach(() => {
    // Remove test database if it exists
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }

    app = express();
    app.use(express.json());
    
    database = new Database(testDbPath);
    logger = new Logger('test-service', 'test-worker');
    routes = new VerificationRoutes(database, logger, 'test-worker');
    
    app.use('/api', routes.getRouter());
  });

  afterEach(() => {
    database.close();
    // Clean up test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe('POST /api/verify', () => {
    beforeEach(async () => {
      // Add a test credential to the database
      const testCredential = {
        id: 'test-credential-123',
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true },
        timestamp: new Date().toISOString(),
        workerId: 'issuance-worker'
      };
      await database.syncCredential(testCredential);
    });

    it('should verify credential by ID successfully', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({ id: 'test-credential-123' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('valid');
      expect(response.body.message).toContain('credential verified by worker-test-worker');
      expect(response.body.credential).toMatchObject({
        id: 'test-credential-123',
        subject: 'test@example.com',
        type: 'email'
      });
      expect(response.body.workerId).toBe('test-worker');
      expect(response.body.timestamp).toBeDefined();
    });

    it('should verify credential by subject and type successfully', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({ 
          subject: 'test@example.com',
          type: 'email'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('valid');
      expect(response.body.credential).toBeDefined();
    });

    it('should verify credential by claims successfully', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({ 
          claims: { email: 'test@example.com', verified: true }
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('valid');
      expect(response.body.credential).toBeDefined();
    });

    it('should return invalid for non-existent credential', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({ id: 'non-existent-id' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.status).toBe('invalid');
      expect(response.body.message).toContain('credential not found');
      expect(response.body.workerId).toBe('test-worker');
    });

    it('should return invalid for subject mismatch', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({ 
          id: 'test-credential-123',
          subject: 'wrong@example.com'
        })
        .expect(400);

      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('invalid');
      expect(response.body.message).toContain('Subject mismatch');
    });

    it('should return invalid for type mismatch', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({ 
          id: 'test-credential-123',
          type: 'phone'
        })
        .expect(400);

      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('invalid');
      expect(response.body.message).toContain('Type mismatch');
    });

    it('should return invalid for claims mismatch', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({ 
          id: 'test-credential-123',
          claims: { email: 'wrong@example.com' }
        })
        .expect(400);

      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('invalid');
      expect(response.body.message).toContain('Claims mismatch');
    });

    it('should return 400 for empty request body', async () => {
      const response = await request(app)
        .post('/api/verify')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.status).toBe('invalid');
      expect(response.body.message).toContain('At least one of id, subject, or claims must be provided');
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.status).toBe('healthy');
      expect(response.body.service).toBe('verification-service');
      expect(response.body.workerId).toBe('test-worker');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
