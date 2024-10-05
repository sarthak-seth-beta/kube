import axios from 'axios';
import { IssueRequest, IssueResponse, VerifyRequest, VerifyResponse, HealthResponse } from '../types';
import { API_ENDPOINTS } from './config';

const api = axios.create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log(`Response from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    console.error('Response error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const issuanceApi = {
  issueCredential: async (data: IssueRequest): Promise<IssueResponse> => {
    const response = await api.post(API_ENDPOINTS.ISSUE, data);
    return response.data;
  },

  healthCheck: async (): Promise<HealthResponse> => {
    const response = await api.get(API_ENDPOINTS.ISSUANCE_HEALTH);
    return response.data;
  },
};

export const verificationApi = {
  verifyCredential: async (data: VerifyRequest): Promise<VerifyResponse> => {
    const response = await api.post(API_ENDPOINTS.VERIFY, data);
    return response.data;
  },

  healthCheck: async (): Promise<HealthResponse> => {
    const response = await api.get(API_ENDPOINTS.VERIFICATION_HEALTH);
    return response.data;
  },
};

export default api;
