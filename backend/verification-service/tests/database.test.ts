import { Database } from '../src/database';
import fs from 'fs';

describe('Database', () => {
  let database: Database;
  const testDbPath = './test-verification.db';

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

  describe('findCredentialById', () => {
    it('should find credential by ID', async () => {
      // First, we need to insert a credential manually since we don't have createCredential
      const credential = {
        id: 'test-id-123',
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true },
        timestamp: new Date().toISOString(),
        workerId: 'test-worker'
      };

      await database.syncCredential(credential);
      const found = await database.findCredentialById('test-id-123');

      expect(found).toMatchObject(credential);
    });

    it('should return null for non-existent ID', async () => {
      const found = await database.findCredentialById('non-existent-id');
      expect(found).toBeNull();
    });
  });

  describe('findCredentialBySubjectAndType', () => {
    it('should find credential by subject and type', async () => {
      const credential = {
        id: 'test-id-456',
        subject: 'test@example.com',
        type: 'email',
        claims: { email: 'test@example.com', verified: true },
        timestamp: new Date().toISOString(),
        workerId: 'test-worker'
      };

      await database.syncCredential(credential);
      const found = await database.findCredentialBySubjectAndType('test@example.com', 'email');

      expect(found).toMatchObject(credential);
    });

    it('should return null for non-existent subject/type', async () => {
      const found = await database.findCredentialBySubjectAndType('nonexistent@example.com', 'email');
      expect(found).toBeNull();
    });
  });

  describe('findCredentialByClaims', () => {
    it('should find credential by claims', async () => {
      const claims = { email: 'test@example.com', verified: true };
      const credential = {
        id: 'test-id-789',
        subject: 'test@example.com',
        type: 'email',
        claims,
        timestamp: new Date().toISOString(),
        workerId: 'test-worker'
      };

      await database.syncCredential(credential);
      const found = await database.findCredentialByClaims(claims);

      expect(found).toMatchObject(credential);
    });

    it('should return null for non-existent claims', async () => {
      const found = await database.findCredentialByClaims({ email: 'nonexistent@example.com' });
      expect(found).toBeNull();
    });
  });

  describe('syncCredential', () => {
    it('should sync credential successfully', async () => {
      const credential = {
        id: 'sync-test-123',
        subject: 'sync@example.com',
        type: 'email',
        claims: { email: 'sync@example.com' },
        timestamp: new Date().toISOString(),
        workerId: 'sync-worker'
      };

      await expect(database.syncCredential(credential)).resolves.not.toThrow();
      
      const found = await database.findCredentialById(credential.id!);
      expect(found).toMatchObject(credential);
    });
  });

  describe('getAllCredentials', () => {
    it('should return all credentials', async () => {
      const credentials = [
        {
          id: 'all-test-1',
          subject: 'test1@example.com',
          type: 'email',
          claims: { email: 'test1@example.com' },
          timestamp: new Date().toISOString(),
          workerId: 'test-worker'
        },
        {
          id: 'all-test-2',
          subject: 'test2@example.com',
          type: 'email',
          claims: { email: 'test2@example.com' },
          timestamp: new Date().toISOString(),
          workerId: 'test-worker'
        }
      ];

      for (const cred of credentials) {
        await database.syncCredential(cred);
      }

      const all = await database.getAllCredentials();
      expect(all).toHaveLength(2);
    });
  });
});
