import React, { useState } from 'react';
import { Shield, Plus, Trash2 } from 'lucide-react';
import { issuanceApi } from '../utils/api';
import { IssueRequest, IssueResponse } from '../types';
import StatusIndicator from '../components/StatusIndicator';

const Issue: React.FC = () => {
  const [credentialData, setCredentialData] = useState<IssueRequest>({
    subject: '',
    type: '',
    claims: {},
  });

  const [newClaimKey, setNewClaimKey] = useState('');
  const [newClaimValue, setNewClaimValue] = useState('');
  const [result, setResult] = useState<{
    status: 'idle' | 'loading' | 'success' | 'error';
    data?: IssueResponse;
    error?: string;
  }>({ status: 'idle' });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentialData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddClaim = () => {
    if (newClaimKey.trim() && newClaimValue.trim()) {
      setCredentialData(prev => ({
        ...prev,
        claims: {
          ...prev.claims,
          [newClaimKey.trim()]: newClaimValue.trim(),
        },
      }));
      setNewClaimKey('');
      setNewClaimValue('');
    }
  };

  const handleRemoveClaim = (key: string) => {
    setCredentialData(prev => {
      const updatedClaims = { ...prev.claims };
      delete updatedClaims[key];
      return {
        ...prev,
        claims: updatedClaims,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credentialData.subject.trim() || !credentialData.type.trim()) {
      setResult({
        status: 'error',
        error: 'Subject and type are required',
      });
      return;
    }

    setResult({ status: 'loading' });

    try {
      const response = await issuanceApi.issueCredential(credentialData);
      setResult({ status: 'success', data: response });
    } catch (error) {
      setResult({
        status: 'error',
        error: error instanceof Error ? error.message : 'Something went wrong',
      });
    }
  };

  const handleReset = () => {
    setCredentialData({
      subject: '',
      type: '',
      claims: {},
    });
    setResult({ status: 'idle' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Shield className="h-8 w-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Issue Credential</h1>
        </div>
        <p className="text-gray-600">
          Create and issue a new digital credential with unique identifier and timestamp.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
          
          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
              Subject *
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={credentialData.subject}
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
              value={credentialData.type}
              onChange={handleInputChange}
              placeholder="e.g., email, identity, certificate"
              className="input-field"
              required
            />
          </div>
        </div>

        {/* Claims */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Claims</h3>
          
          {/* Add Claim Form */}
          <div className="flex space-x-2">
            <input
              type="text"
              value={newClaimKey}
              onChange={(e) => setNewClaimKey(e.target.value)}
              placeholder="Claim key"
              className="input-field flex-1"
            />
            <input
              type="text"
              value={newClaimValue}
              onChange={(e) => setNewClaimValue(e.target.value)}
              placeholder="Claim value"
              className="input-field flex-1"
            />
            <button
              type="button"
              onClick={handleAddClaim}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add
            </button>
          </div>

          {/* Display Claims */}
          {Object.keys(credentialData.claims).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Current Claims:</h4>
              {Object.entries(credentialData.claims).map(([key, value]) => (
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

        {/* Submit Buttons */}
        <div className="flex space-x-4">
          <button type="submit" className="btn-primary flex-1">
            Issue Credential
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary">
            Reset
          </button>
        </div>
      </form>

      {/* Response */}
      {result.status !== 'idle' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response</h3>
          
          {result.status === 'loading' && (
            <StatusIndicator status="loading" message="Issuing credential..." />
          )}

          {result.status === 'success' && result.data && (
            <div className="space-y-4">
              <StatusIndicator 
                status="success" 
                message={result.data.message} 
              />
              
              {result.data.credential && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Issued Credential:</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">ID:</span>{' '}
                      <span className="text-gray-900 font-mono">{result.data.credential.id}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Subject:</span>{' '}
                      <span className="text-gray-900">{result.data.credential.subject}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Type:</span>{' '}
                      <span className="text-gray-900">{result.data.credential.type}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Worker ID:</span>{' '}
                      <span className="text-gray-900">{result.data.credential.workerId}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Timestamp:</span>{' '}
                      <span className="text-gray-900">
                        {new Date(result.data.credential.timestamp!).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Claims:</span>
                      <pre className="mt-1 text-xs bg-white p-2 rounded border overflow-x-auto">
                        {JSON.stringify(result.data.credential.claims, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {result.status === 'error' && (
            <StatusIndicator 
              status="error" 
              message={result.error || 'Failed to issue credential'} 
            />
          )}
        </div>
      )}
    </div>
  );
};

export default Issue;
