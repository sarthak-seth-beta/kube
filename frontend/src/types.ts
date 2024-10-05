export interface Credential {
  id?: string;
  subject: string;
  type: string;
  claims: Record<string, any>;
  timestamp?: string;
  workerId?: string;
}

export interface IssueRequest {
  subject: string;
  type: string;
  claims: Record<string, any>;
}

export interface IssueResponse {
  success: boolean;
  message: string;
  credential?: Credential;
  error?: string;
}

export interface VerifyRequest {
  id?: string;
  subject?: string;
  type?: string;
  claims?: Record<string, any>;
}

export interface VerifyResponse {
  success: boolean;
  status: 'valid' | 'invalid';
  message: string;
  credential?: Credential;
  workerId?: string;
  timestamp?: string;
  error?: string;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  service: string;
  workerId: string;
}
