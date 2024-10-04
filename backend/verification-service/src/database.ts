import sqlite3 from 'sqlite3';
import { Credential } from './types';
import fs from 'fs';
import path from 'path';

export class Database {
  private db: sqlite3.Database;

  constructor(dbPath: string = './data/verification.db') {
    // Ensure the directory exists
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new sqlite3.Database(dbPath);
    this.initializeDatabase();
  }

  private initializeDatabase(): void {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS credentials (
        id TEXT PRIMARY KEY,
        subject TEXT NOT NULL,
        type TEXT NOT NULL,
        claims TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        worker_id TEXT NOT NULL
      )
    `;

    this.db.run(createTableQuery, (err) => {
      if (err) {
        console.error('Error creating table:', err);
      } else {
        console.log('Database initialized successfully');
      }
    });
  }

  async findCredentialById(id: string): Promise<Credential | null> {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT id, subject, type, claims, timestamp, worker_id
        FROM credentials
        WHERE id = ?
      `;

      this.db.get(query, [id], (err, row: any) => {
        if (err) {
          reject(err);
        } else if (row) {
          const credential: Credential = {
            id: row.id,
            subject: row.subject,
            type: row.type,
            claims: JSON.parse(row.claims),
            timestamp: row.timestamp,
            workerId: row.worker_id
          };
          resolve(credential);
        } else {
          resolve(null);
        }
      });
    });
  }

  async findCredentialBySubjectAndType(subject: string, type: string): Promise<Credential | null> {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT id, subject, type, claims, timestamp, worker_id
        FROM credentials
        WHERE subject = ? AND type = ?
      `;

      this.db.get(query, [subject, type], (err, row: any) => {
        if (err) {
          reject(err);
        } else if (row) {
          const credential: Credential = {
            id: row.id,
            subject: row.subject,
            type: row.type,
            claims: JSON.parse(row.claims),
            timestamp: row.timestamp,
            workerId: row.worker_id
          };
          resolve(credential);
        } else {
          resolve(null);
        }
      });
    });
  }

  async findCredentialByClaims(claims: Record<string, any>): Promise<Credential | null> {
    return new Promise((resolve, reject) => {
      const claimsJson = JSON.stringify(claims);
      const query = `
        SELECT id, subject, type, claims, timestamp, worker_id
        FROM credentials
        WHERE claims = ?
      `;

      this.db.get(query, [claimsJson], (err, row: any) => {
        if (err) {
          reject(err);
        } else if (row) {
          const credential: Credential = {
            id: row.id,
            subject: row.subject,
            type: row.type,
            claims: JSON.parse(row.claims),
            timestamp: row.timestamp,
            workerId: row.worker_id
          };
          resolve(credential);
        } else {
          resolve(null);
        }
      });
    });
  }

  async getAllCredentials(): Promise<Credential[]> {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT id, subject, type, claims, timestamp, worker_id
        FROM credentials
        ORDER BY timestamp DESC
      `;

      this.db.all(query, [], (err, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          const credentials: Credential[] = rows.map(row => ({
            id: row.id,
            subject: row.subject,
            type: row.type,
            claims: JSON.parse(row.claims),
            timestamp: row.timestamp,
            workerId: row.worker_id
          }));
          resolve(credentials);
        }
      });
    });
  }

  // Method to sync credentials from issuance service (for demo purposes)
  async syncCredential(credential: Credential): Promise<void> {
    return new Promise((resolve, reject) => {
      const claimsJson = JSON.stringify(credential.claims);
      const query = `
        INSERT OR REPLACE INTO credentials (id, subject, type, claims, timestamp, worker_id)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      this.db.run(
        query,
        [credential.id, credential.subject, credential.type, claimsJson, credential.timestamp, credential.workerId],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  }

  close(): void {
    this.db.close();
  }
}
