import { Router, Request, Response } from 'express';
import { Database } from './database';
import { Logger } from '../shared/logger';
import { VerifyRequest, VerifyResponse, HealthResponse } from './types';

export class VerificationRoutes {
  private router: Router;
  private database: Database;
  private logger: Logger;
  private workerId: string;

  constructor(database: Database, logger: Logger, workerId: string) {
    this.router = Router();
    this.database = database;
    this.logger = logger;
    this.workerId = workerId;
    this.setupRoutes();
  }

  private setupRoutes(): void {
    this.router.post('/verify', this.verifyCredential.bind(this));
    this.router.get('/health', this.healthCheck.bind(this));
  }

  private async verifyCredential(req: Request, res: Response): Promise<void> {
    try {
      const verifyRequest: VerifyRequest = req.body;

      this.logger.info('Verifying credential', { request: verifyRequest });

      if (verifyRequest.id) {
        try {
          const issuanceResponse = await fetch(`http://localhost:3001/api/credential/${verifyRequest.id}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
          });
          
          if (issuanceResponse.ok) {
            const issuanceData = await issuanceResponse.json() as any;
            if (issuanceData.success && issuanceData.credential) {
              await this.database.syncCredential(issuanceData.credential);
              this.logger.info('Credential synced from issuance service', { id: verifyRequest.id });
            }
          }
        } catch (syncError) {
          this.logger.debug('Could not sync with issuance service', { error: syncError });
        }
      }

      if (!verifyRequest.id && !verifyRequest.subject && !verifyRequest.claims) {
        this.logger.warn('No identification method provided', { body: req.body });
        res.status(400).json({
          success: false,
          status: 'invalid',
          message: 'At least one of id, subject, or claims must be provided',
          error: 'VALIDATION_ERROR'
        });
        return;
      }

      let credential = null;

      if (verifyRequest.id) {
        credential = await this.database.findCredentialById(verifyRequest.id);
        this.logger.info('Searched by ID', { id: verifyRequest.id, found: !!credential });
      }

      if (!credential && verifyRequest.subject && verifyRequest.type) {
        credential = await this.database.findCredentialBySubjectAndType(
          verifyRequest.subject,
          verifyRequest.type
        );
        this.logger.info('Searched by subject and type', { 
          subject: verifyRequest.subject, 
          type: verifyRequest.type, 
          found: !!credential 
        });
      }

      if (!credential && verifyRequest.claims) {
        credential = await this.database.findCredentialByClaims(verifyRequest.claims);
        this.logger.info('Searched by claims', { claims: verifyRequest.claims, found: !!credential });
      }

      const timestamp = new Date().toISOString();

      if (credential) {
        let isValid = true;
        let validationMessage = '';

        if (verifyRequest.subject && credential.subject !== verifyRequest.subject) {
          isValid = false;
          validationMessage = 'Subject mismatch';
        }

        if (verifyRequest.type && credential.type !== verifyRequest.type) {
          isValid = false;
          validationMessage = 'Type mismatch';
        }

        if (verifyRequest.claims && JSON.stringify(credential.claims) !== JSON.stringify(verifyRequest.claims)) {
          isValid = false;
          validationMessage = 'Claims mismatch';
        }

        this.logger.info('Verification completed', { 
          credentialId: credential.id,
          isValid,
          validationMessage,
          workerId: this.workerId
        });

        const response: VerifyResponse = {
          success: true,
          status: isValid ? 'valid' : 'invalid',
          message: isValid 
            ? `credential verified by worker-${this.workerId}` 
            : `verification failed: ${validationMessage}`,
          credential: isValid ? credential : undefined,
          workerId: this.workerId,
          timestamp
        };

        res.status(isValid ? 200 : 400).json(response);
      } else {
        this.logger.info('Credential not found', { 
          request: verifyRequest,
          workerId: this.workerId
        });

        const response: VerifyResponse = {
          success: false,
          status: 'invalid',
          message: `credential not found - verified by worker-${this.workerId}`,
          workerId: this.workerId,
          timestamp
        };

        res.status(404).json(response);
      }

    } catch (error) {
      this.logger.error('Failed to verify credential', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });

      res.status(500).json({
        success: false,
        status: 'invalid',
        message: 'Failed to verify credential',
        error: 'INTERNAL_ERROR',
        workerId: this.workerId,
        timestamp: new Date().toISOString()
      });
    }
  }

  private healthCheck(req: Request, res: Response): void {
    const response: HealthResponse = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'verification-service',
      workerId: this.workerId
    };

    this.logger.info('Health check');
    res.status(200).json(response);
  }

  public getRouter(): Router {
    return this.router;
  }
}
