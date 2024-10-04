import request from 'supertest';
import express from 'express';
import { Database } from '../src/database';
import { Logger } from '../src/logger';
import { IssuanceRoutes } from '../src/routes';
import fs from 'fs';

describe('IssuanceRoutes', () => {
  let app: express.Application;
  let database: Database;
  let logger: Logger;
  let routes: IssuanceRoutes;
  const testDbPath = './test-routes-issuance.db';

  beforeEach(() => {
    // Remove test database if it exists
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }

    app = express();
    app.use(express.json());
    
    database = new Database(testDbPath);
    logger = new Logger('test-service', 'test-worker');
    routes = new IssuanceRoutes(database, logger, 'test-worker');
    
    app.use('/api', routes.getRouter());
  });

  afterEach(() => {
    database.close();
    // Clean up test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe('POST /api/issue', () => {
    it('should issue a new credential successfully', async () => {
      const credentialData = {
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true }
      };

      const response = await request(app)
        .post('/api/issue')
        .send(credentialData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('credential issued by worker-test-worker');
      expect(response.body.credential).toMatchObject({
        subject: credentialData.subject,
        type: credentialData.type,
        claims: credentialData.claims,
        workerId: 'test-worker'
      });
      expect(response.body.credential.id).toBeDefined();
      expect(response.body.credential.timestamp).toBeDefined();
    });

    it('should return 409 if credential already exists', async () => {
      const credentialData = {
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true }
      };

      // Create credential first
      await request(app)
        .post('/api/issue')
        .send(credentialData)
        .expect(201);

      // Try to create same credential again
      const response = await request(app)
        .post('/api/issue')
        .send(credentialData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Credential already issued');
      expect(response.body.credential).toBeDefined();
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/issue')
        .send({ subject: 'test@example.com' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Missing required fields');
      expect(response.body.error).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for empty request body', async () => {
      const response = await request(app)
        .post('/api/issue')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Missing required fields');
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.status).toBe('healthy');
      expect(response.body.service).toBe('issuance-service');
      expect(response.body.workerId).toBe('test-worker');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
