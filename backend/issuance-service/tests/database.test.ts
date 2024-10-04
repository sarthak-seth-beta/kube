import { Database } from '../src/database';
import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';

describe('Database', () => {
  let database: Database;
  const testDbPath = './test-issuance.db';

  beforeEach(() => {
    // Remove test database if it exists
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
    database = new Database(testDbPath);
  });

  afterEach(() => {
    database.close();
    // Clean up test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe('createCredential', () => {
    it('should create a new credential successfully', async () => {
      const credentialData = {
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true }
      };
      const workerId = 'test-worker';

      const result = await database.createCredential(credentialData, workerId);

      expect(result).toMatchObject({
        subject: credentialData.subject,
        type: credentialData.type,
        claims: credentialData.claims,
        workerId
      });
      expect(result.id).toBeDefined();
      expect(result.timestamp).toBeDefined();
    });
  });

  describe('findCredentialBySubjectAndType', () => {
    it('should find existing credential', async () => {
      const credentialData = {
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true }
      };
      const workerId = 'test-worker';

      // Create credential first
      await database.createCredential(credentialData, workerId);

      // Find it
      const found = await database.findCredentialBySubjectAndType(
        credentialData.subject,
        credentialData.type
      );

      expect(found).toMatchObject({
        subject: credentialData.subject,
        type: credentialData.type,
        claims: credentialData.claims,
        workerId
      });
    });

    it('should return null for non-existent credential', async () => {
      const found = await database.findCredentialBySubjectAndType(
        'nonexistent@example.com',
        'email'
      );

      expect(found).toBeNull();
    });
  });

  describe('findCredentialById', () => {
    it('should find credential by ID', async () => {
      const credentialData = {
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true }
      };
      const workerId = 'test-worker';

      const created = await database.createCredential(credentialData, workerId);
      const found = await database.findCredentialById(created.id!);

      expect(found).toMatchObject(created);
    });

    it('should return null for non-existent ID', async () => {
      const found = await database.findCredentialById('non-existent-id');
      expect(found).toBeNull();
    });
  });

  describe('getAllCredentials', () => {
    it('should return all credentials', async () => {
      const credentials = [
        {
          subject: 'test1@example.com',
          type: 'email',
          claims: { email: 'test1@example.com' }
        },
        {
          subject: 'test2@example.com',
          type: 'email',
          claims: { email: 'test2@example.com' }
        }
      ];

      for (const cred of credentials) {
        await database.createCredential(cred, 'test-worker');
      }

      const all = await database.getAllCredentials();
      expect(all).toHaveLength(2);
      expect(all[0].subject).toBe('test2@example.com'); // Should be ordered by timestamp DESC
    });
  });
});
