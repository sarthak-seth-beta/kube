import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle, Server, Clock } from 'lucide-react';
import { issuanceApi, verificationApi } from '../utils/api';
import StatusIndicator from '../components/StatusIndicator';

const Home: React.FC = () => {
  const [issuanceStatus, setIssuanceStatus] = useState<{
    status: 'loading' | 'success' | 'error';
    data?: any;
    error?: string;
  }>({ status: 'loading' });

  const [verificationStatus, setVerificationStatus] = useState<{
    status: 'loading' | 'success' | 'error';
    data?: any;
    error?: string;
  }>({ status: 'loading' });

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const issuanceData = await issuanceApi.healthCheck();
        setIssuanceStatus({ status: 'success', data: issuanceData });
      } catch (error) {
        setIssuanceStatus({ 
          status: 'error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }

      try {
        const verificationData = await verificationApi.healthCheck();
        setVerificationStatus({ status: 'success', data: verificationData });
      } catch (error) {
        setVerificationStatus({ 
          status: 'error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    };

    checkHealth();
  }, []);

  const features = [
    {
      icon: Shield,
      title: 'Issue Credentials',
      description: 'Create and issue digital credentials with unique identifiers and timestamps.',
      href: '/issue',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: CheckCircle,
      title: 'Verify Credentials',
      description: 'Verify the authenticity and validity of issued credentials.',
      href: '/verify',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Kube Credential Management System
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          A microservice-based platform for issuing and verifying digital credentials 
          with Kubernetes-native scalability and reliability.
        </p>
      </div>

      {/* Service Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center mb-4">
            <Server className="h-6 w-6 text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Issuance Service</h3>
          </div>
          {issuanceStatus.status === 'loading' && (
            <StatusIndicator status="loading" message="Checking service health..." />
          )}
          {issuanceStatus.status === 'success' && issuanceStatus.data && (
            <div className="space-y-2">
              <StatusIndicator 
                status="success" 
                message={`Service is healthy - Worker: ${issuanceStatus.data.workerId}`} 
              />
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="h-4 w-4 mr-1" />
                Last updated: {new Date(issuanceStatus.data.timestamp).toLocaleString()}
              </div>
            </div>
          )}
          {issuanceStatus.status === 'error' && (
            <StatusIndicator 
              status="error" 
              message={`Service unavailable: ${issuanceStatus.error}`} 
            />
          )}
        </div>

        <div className="card">
          <div className="flex items-center mb-4">
            <Server className="h-6 w-6 text-green-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Verification Service</h3>
          </div>
          {verificationStatus.status === 'loading' && (
            <StatusIndicator status="loading" message="Checking service health..." />
          )}
          {verificationStatus.status === 'success' && verificationStatus.data && (
            <div className="space-y-2">
              <StatusIndicator 
                status="success" 
                message={`Service is healthy - Worker: ${verificationStatus.data.workerId}`} 
              />
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="h-4 w-4 mr-1" />
                Last updated: {new Date(verificationStatus.data.timestamp).toLocaleString()}
              </div>
            </div>
          )}
          {verificationStatus.status === 'error' && (
            <StatusIndicator 
              status="error" 
              message={`Service unavailable: ${verificationStatus.error}`} 
            />
          )}
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <a
              key={feature.title}
              href={feature.href}
              className="card hover:shadow-lg transition-shadow duration-200 cursor-pointer"
            >
              <div className="flex items-center mb-4">
                <div className={`p-3 rounded-lg ${feature.bgColor} mr-4`}>
                  <Icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {feature.title}
                </h3>
              </div>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </a>
          );
        })}
      </div>

      {/* Architecture Info */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Architecture</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Microservices</div>
            <div className="text-gray-600">Independent, scalable services</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Kubernetes</div>
            <div className="text-gray-600">Container orchestration & scaling</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">SQLite</div>
            <div className="text-gray-600">Lightweight persistence layer</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
