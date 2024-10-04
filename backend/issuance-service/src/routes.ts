import { Router, Request, Response } from 'express';
import { Database } from './database';
import { Logger } from '../shared/logger';
import { IssueRequest, IssueResponse, HealthResponse } from './types';

export class IssuanceRoutes {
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
    this.router.post('/issue', this.issueCredential.bind(this));
    this.router.get('/credential/:id', this.getCredentialById.bind(this));
    this.router.get('/health', this.healthCheck.bind(this));
  }

  private async issueCredential(req: Request, res: Response): Promise<void> {
    try {
      const { subject, type, claims }: IssueRequest = req.body;

      if (!subject || !type || !claims) {
        this.logger.warn('Missing required fields', { body: req.body });
        res.status(400).json({
          success: false,
          message: 'Subject, type, and claims are required',
          error: 'VALIDATION_ERROR'
        });
        return;
      }

      this.logger.info('Issuing credential', { subject, type });

      const existingCredential = await this.database.findCredentialBySubjectAndType(subject, type);
      
      if (existingCredential) {
        this.logger.info('Credential exists', { 
          subject, 
          type, 
          existingId: existingCredential.id 
        });
        
        res.status(409).json({
          success: false,
          message: 'Credential already exists',
          credential: existingCredential
        });
        return;
      }

      const newCredential = await this.database.createCredential(
        { subject, type, claims },
        this.workerId
      );

      this.logger.info('Credential created', { 
        credentialId: newCredential.id,
        subject,
        type,
        workerId: this.workerId
      });

      const response: IssueResponse = {
        success: true,
        message: `credential issued by worker-${this.workerId}`,
        credential: newCredential
      };

      res.status(201).json(response);

    } catch (error) {
      this.logger.error('Failed to issue credential', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });

      res.status(500).json({
        success: false,
        message: 'Failed to issue credential',
        error: 'INTERNAL_ERROR'
      });
    }
  }

  private async getCredentialById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      this.logger.info('Looking up credential', { id });

      const credential = await this.database.findCredentialById(id);

      if (credential) {
        this.logger.info('Credential found', { id, subject: credential.subject });
        res.status(200).json({
          success: true,
          credential
        });
      } else {
        this.logger.info('Credential not found', { id });
        res.status(404).json({
          success: false,
          message: 'Credential not found'
        });
      }
    } catch (error) {
      this.logger.error('Failed to get credential', { 
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      res.status(500).json({
        success: false,
        message: 'Failed to get credential',
        error: 'INTERNAL_ERROR'
      });
    }
  }

  private healthCheck(req: Request, res: Response): void {
    const response: HealthResponse = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'issuance-service',
      workerId: this.workerId
    };

    this.logger.info('Health check');
    res.status(200).json(response);
  }

  public getRouter(): Router {
    return this.router;
  }
}
