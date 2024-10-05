import React, { useState } from 'react';
import { CheckCircle, Search, Trash2 } from 'lucide-react';
import { verificationApi } from '../utils/api';
import { VerifyRequest, VerifyResponse } from '../types';
import StatusIndicator from '../components/StatusIndicator';

const Verify: React.FC = () => {
  const [verificationMethod, setVerificationMethod] = useState<'id' | 'subject-type' | 'claims'>('id');
  const [formData, setFormData] = useState<VerifyRequest>({});
  const [claimKey, setClaimKey] = useState('');
  const [claimValue, setClaimValue] = useState('');
  const [response, setResponse] = useState<{
    status: 'idle' | 'loading' | 'success' | 'error';
    data?: VerifyResponse;
    error?: string;
  }>({ status: 'idle' });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddClaim = () => {
    if (claimKey.trim() && claimValue.trim()) {
      setFormData(prev => ({
        ...prev,
        claims: {
          ...prev.claims,
          [claimKey.trim()]: claimValue.trim(),
        },
      }));
      setClaimKey('');
      setClaimValue('');
    }
  };

  const handleRemoveClaim = (key: string) => {
    setFormData(prev => {
      const newClaims = { ...prev.claims };
      delete newClaims[key];
      return {
        ...prev,
        claims: newClaims,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate based on verification method
    if (verificationMethod === 'id' && !formData.id?.trim()) {
      setResponse({
        status: 'error',
        error: 'Credential ID is required',
      });
      return;
    }

    if (verificationMethod === 'subject-type' && (!formData.subject?.trim() || !formData.type?.trim())) {
      setResponse({
        status: 'error',
        error: 'Subject and type are required',
      });
      return;
    }

    if (verificationMethod === 'claims' && (!formData.claims || Object.keys(formData.claims).length === 0)) {
      setResponse({
        status: 'error',
        error: 'At least one claim is required',
      });
      return;
    }

    setResponse({ status: 'loading' });

    try {
      const result = await verificationApi.verifyCredential(formData);
      setResponse({ status: 'success', data: result });
    } catch (error) {
      setResponse({
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      });
    }
  };

  const handleReset = () => {
    setFormData({});
    setResponse({ status: 'idle' });
  };

  const handleMethodChange = (method: 'id' | 'subject-type' | 'claims') => {
    setVerificationMethod(method);
    setFormData({});
    setResponse({ status: 'idle' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Verify Credential</h1>
        </div>
        <p className="text-gray-600">
          Verify the authenticity and validity of an issued credential.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6">
        {/* Verification Method */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Verification Method</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => handleMethodChange('id')}
              className={`p-4 rounded-lg border-2 text-center transition-colors duration-200 ${
                verificationMethod === 'id'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium">By ID</div>
              <div className="text-sm text-gray-600">Most specific</div>
            </button>
            
            <button
              type="button"
              onClick={() => handleMethodChange('subject-type')}
              className={`p-4 rounded-lg border-2 text-center transition-colors duration-200 ${
                verificationMethod === 'subject-type'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium">By Subject & Type</div>
              <div className="text-sm text-gray-600">Standard lookup</div>
            </button>
            
            <button
              type="button"
              onClick={() => handleMethodChange('claims')}
              className={`p-4 rounded-lg border-2 text-center transition-colors duration-200 ${
                verificationMethod === 'claims'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium">By Claims</div>
              <div className="text-sm text-gray-600">Flexible matching</div>
            </button>
          </div>
        </div>

        {/* Form Fields Based on Method */}
        {verificationMethod === 'id' && (
          <div>
            <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
              Credential ID *
            </label>
            <input
              type="text"
              id="id"
              name="id"
              value={formData.id || ''}
              onChange={handleInputChange}
              placeholder="Enter the credential ID"
              className="input-field"
              required
            />
          </div>
        )}

        {verificationMethod === 'subject-type' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                Subject *
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject || ''}
                onChange={handleInputChange}
                placeholder="e.g., user@example.com"
                className="input-field"
                required
              />
            </div>
            
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                Type *
              </label>
              <input
                type="text"
                id="type"
                name="type"
                value={formData.type || ''}
                onChange={handleInputChange}
                placeholder="e.g., email, identity, certificate"
                className="input-field"
                required
              />
            </div>
          </div>
        )}

        {verificationMethod === 'claims' && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-700">Claims to Match</h4>
            
            {/* Add Claim Form */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={claimKey}
                onChange={(e) => setClaimKey(e.target.value)}
                placeholder="Claim key"
                className="input-field flex-1"
              />
              <input
                type="text"
                value={claimValue}
                onChange={(e) => setClaimValue(e.target.value)}
                placeholder="Claim value"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={handleAddClaim}
                className="btn-primary flex items-center"
              >
                <Search className="h-4 w-4 mr-1" />
                Add
              </button>
            </div>

            {/* Display Claims */}
            {formData.claims && Object.keys(formData.claims).length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-700">Claims to verify:</h5>
                {Object.entries(formData.claims).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <span className="text-sm">
                      <span className="font-medium text-gray-900">{key}:</span>{' '}
                      <span className="text-gray-600">{value}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveClaim(key)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex space-x-4">
          <button type="submit" className="btn-primary flex-1">
            Verify Credential
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary">
            Reset
          </button>
        </div>
      </form>

      {/* Response */}
      {response.status !== 'idle' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Result</h3>
          
          {response.status === 'loading' && (
            <StatusIndicator status="loading" message="Verifying credential..." />
          )}

          {response.status === 'success' && response.data && (
            <div className="space-y-4">
              <StatusIndicator 
                status={response.data.status === 'valid' ? 'success' : 'error'}
                message={response.data.message} 
              />
              
              {response.data.credential && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Credential Details:</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">ID:</span>{' '}
                      <span className="text-gray-900 font-mono">{response.data.credential.id}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Subject:</span>{' '}
                      <span className="text-gray-900">{response.data.credential.subject}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Type:</span>{' '}
                      <span className="text-gray-900">{response.data.credential.type}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Original Worker:</span>{' '}
                      <span className="text-gray-900">{response.data.credential.workerId}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Verification Worker:</span>{' '}
                      <span className="text-gray-900">{response.data.workerId}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Issued At:</span>{' '}
                      <span className="text-gray-900">
                        {new Date(response.data.credential.timestamp!).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Verified At:</span>{' '}
                      <span className="text-gray-900">
                        {new Date(response.data.timestamp!).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Claims:</span>
                      <pre className="mt-1 text-xs bg-white p-2 rounded border overflow-x-auto">
                        {JSON.stringify(response.data.credential.claims, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {response.status === 'error' && (
            <StatusIndicator 
              status="error" 
              message={response.error || 'Failed to verify credential'} 
            />
          )}
        </div>
      )}
    </div>
  );
};

export default Verify;
