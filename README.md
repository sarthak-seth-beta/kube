# Kube Credential

A microservice-based credential management system built with Node.js, TypeScript, React, and Kubernetes.

## Overview

Kube Credential demonstrates a production-ready microservice architecture with two independent backend services for credential issuance and verification, plus a React frontend. The system is designed for Kubernetes deployment with horizontal scaling capabilities.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │ Issuance Service │    │Verification Service│
│   (Port 3000)   │◄──►│   (Port 3001)   │    │   (Port 3002)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       ▼                       ▼
         │              ┌─────────────────┐    ┌─────────────────┐
         │              │   SQLite DB     │    │   SQLite DB     │
         │              │  (Issuance)     │    │ (Verification)  │
         │              └─────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┐
│   Kubernetes    │
│   Orchestration │
└─────────────────┘
```

### Components

1. **Issuance Service** - Creates and stores digital credentials
2. **Verification Service** - Validates credential authenticity
3. **React Frontend** - User interface for credential operations
4. **Kubernetes** - Container orchestration and scaling

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- Kubernetes cluster (for production deployment)

### Local Development with Docker Compose

1. Clone and navigate to the project:
   ```bash
   git clone <repository-url>
   cd kube-credential
   ```

2. Build and start all services:
   ```bash
   docker-compose up --build
   ```

3. Access the application:
   - Frontend: http://localhost:3000
   - Issuance API: http://localhost:3001
   - Verification API: http://localhost:3002

4. Scale services (optional):
   ```bash
   docker-compose up --scale issuance=3 --scale verification=3
   ```

### Local Development (Manual)

1. Install dependencies for each service:
   ```bash
   # Backend services
   cd backend/issuance-service && npm install
   cd ../verification-service && npm install
   
   # Frontend
   cd ../../frontend && npm install
   ```

2. Start services in separate terminals:
   ```bash
   # Terminal 1 - Issuance Service
   cd backend/issuance-service
   npm run dev
   
   # Terminal 2 - Verification Service
   cd backend/verification-service
   npm run dev
   
   # Terminal 3 - Frontend
   cd frontend
   npm run dev
   ```

## Testing

### Backend Services

```bash
# Run tests for issuance service
cd backend/issuance-service
npm test

# Run tests for verification service
cd backend/verification-service
npm test

# Run tests with coverage
npm run test:coverage
```

### Frontend

```bash
cd frontend
npm test
npm run test:coverage
```

## Kubernetes Deployment

### Prerequisites

- Kubernetes cluster (minikube, kind, or cloud provider)
- kubectl configured
- Docker images built and available

### Build Docker Images

```bash
# Build all images
docker build -t kube-credential-issuance:latest ./backend/issuance-service
docker build -t kube-credential-verification:latest ./backend/verification-service
docker build -t kube-credential-frontend:latest ./frontend
```

### Deploy to Kubernetes

```bash
# Apply all manifests
kubectl apply -k k8s/

# Or apply individually
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/issuance-deployment.yaml
kubectl apply -f k8s/verification-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/services.yaml
kubectl apply -f k8s/ingress.yaml
kubectl apply -f k8s/hpa.yaml
```

### Access the Application

```bash
# Port forward to access services
kubectl port-forward -n kube-credential service/frontend-service 3000:80
kubectl port-forward -n kube-credential service/issuance-service 3001:3001
kubectl port-forward -n kube-credential service/verification-service 3002:3002

# Or use ingress (if configured)
# Add to /etc/hosts: 127.0.0.1 kube-credential.local
# Access: http://kube-credential.local
```

### Scaling

```bash
# Manual scaling
kubectl scale deployment issuance-service --replicas=5 -n kube-credential
kubectl scale deployment verification-service --replicas=5 -n kube-credential

# HPA will automatically scale based on CPU/memory usage
```

## API Documentation

### Issuance Service

**Base URL:** `http://localhost:3001`

#### Issue Credential
```http
POST /api/issue
Content-Type: application/json

{
  "subject": "user@example.com",
  "type": "email",
  "claims": {
    "email": "user@example.com",
    "verified": true,
    "role": "user"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "credential issued by worker-issuance-worker-abc123",
  "credential": {
    "id": "uuid-here",
    "subject": "user@example.com",
    "type": "email",
    "claims": {
      "email": "user@example.com",
      "verified": true,
      "role": "user"
    },
    "timestamp": "2024-01-01T12:00:00.000Z",
    "workerId": "issuance-worker-abc123"
  }
}
```

#### Health Check
```http
GET /api/health
```

### Verification Service

**Base URL:** `http://localhost:3002`

#### Verify Credential
```http
POST /api/verify
Content-Type: application/json

{
  "id": "uuid-here"
}
```

**Alternative verification methods:**
```json
// By subject and type
{
  "subject": "user@example.com",
  "type": "email"
}

// By claims
{
  "claims": {
    "email": "user@example.com",
    "verified": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "status": "valid",
  "message": "credential verified by worker-verification-worker-xyz789",
  "credential": {
    "id": "uuid-here",
    "subject": "user@example.com",
    "type": "email",
    "claims": {
      "email": "user@example.com",
      "verified": true,
      "role": "user"
    },
    "timestamp": "2024-01-01T12:00:00.000Z",
    "workerId": "issuance-worker-abc123"
  },
  "workerId": "verification-worker-xyz789",
  "timestamp": "2024-01-01T12:05:00.000Z"
}
```

## Configuration

### Environment Variables

#### Issuance Service
- `PORT` - Service port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `DB_PATH` - SQLite database path
- `POD_NAME` - Kubernetes pod name for worker identification

#### Verification Service
- `PORT` - Service port (default: 3002)
- `NODE_ENV` - Environment (development/production)
- `DB_PATH` - SQLite database path
- `POD_NAME` - Kubernetes pod name for worker identification

#### Frontend
- `VITE_ISSUANCE_SERVICE_URL` - Issuance service URL
- `VITE_VERIFICATION_SERVICE_URL` - Verification service URL

### Kubernetes Configuration

The application uses ConfigMaps for configuration management:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: kube-credential-config
data:
  NODE_ENV: "production"
  ISSUANCE_PORT: "3001"
  VERIFICATION_PORT: "3002"
  # ... other config
```

## Monitoring & Logging

### Health Checks

All services expose health endpoints:
- Issuance: `GET /api/health`
- Verification: `GET /api/health`
- Frontend: `GET /health`

### Structured Logging

Services use JSON structured logging with the following format:
```json
{
  "timestamp": "2024-01-01T12:00:00.000Z",
  "level": "INFO",
  "message": "Credential issued successfully",
  "service": "issuance-service",
  "workerId": "issuance-worker-abc123",
  "credentialId": "uuid-here"
}
```

### Kubernetes Monitoring

- **Liveness Probes:** Ensure containers are running
- **Readiness Probes:** Ensure containers are ready to serve traffic
- **Resource Limits:** CPU and memory limits defined
- **HPA:** Automatic scaling based on resource usage

## Development

### Project Structure

```
kube-credential/
├── backend/
│   ├── issuance-service/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── routes.ts
│   │   │   ├── database.ts
│   │   │   ├── logger.ts
│   │   │   └── types.ts
│   │   ├── tests/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── verification-service/
│       ├── src/
│       ├── tests/
│       ├── Dockerfile
│       └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── utils/
│   │   └── types.ts
│   ├── Dockerfile
│   └── package.json
├── k8s/
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── *-deployment.yaml
│   ├── services.yaml
│   ├── ingress.yaml
│   └── hpa.yaml
├── docker-compose.yml
└── README.md
```

### Key Features

- **TypeScript:** Full type safety across all services
- **Microservices:** Independent, scalable services
- **Containerization:** Docker images for all components
- **Kubernetes:** Production-ready manifests with HPA
- **Testing:** Comprehensive unit tests with Jest
- **Logging:** Structured JSON logging
- **Health Checks:** Built-in health monitoring
- **Worker Identification:** Pod name injection for request tracking

## Security Considerations

- **Input Validation:** All API inputs are validated
- **Error Handling:** Proper error responses without sensitive data
- **Resource Limits:** Kubernetes resource constraints
- **Non-root Containers:** Security best practices
- **Health Checks:** Liveness and readiness probes

## Production Deployment

### Cloud Provider Setup

1. **Build and push images to container registry:**
   ```bash
   # Tag for your registry
   docker tag kube-credential-issuance:latest your-registry/kube-credential-issuance:latest
   docker tag kube-credential-verification:latest your-registry/kube-credential-verification:latest
   docker tag kube-credential-frontend:latest your-registry/kube-credential-frontend:latest
   
   # Push to registry
   docker push your-registry/kube-credential-issuance:latest
   docker push your-registry/kube-credential-verification:latest
   docker push your-registry/kube-credential-frontend:latest
   ```

2. **Update image references in Kubernetes manifests**

3. **Deploy to your Kubernetes cluster**

### Scaling Considerations

- **Horizontal Pod Autoscaler:** Automatically scales based on CPU/memory
- **Resource Requests/Limits:** Properly configured for production
- **Persistent Storage:** PVCs for data persistence
- **Load Balancing:** Kubernetes services provide load balancing

## Assumptions Made

1. **SQLite for Persistence:** Lightweight database suitable for demo/prototype
2. **In-memory Credential Sync:** Verification service has its own database
3. **No Authentication:** Public APIs for demonstration purposes
4. **Single Namespace:** All resources deployed in `kube-credential` namespace
5. **Local Development:** Docker Compose for local testing
6. **Basic Ingress:** Simple routing without SSL/TLS for demo

## Troubleshooting

### Common Issues

1. **Services not starting:**
   ```bash
   # Check logs
   docker-compose logs issuance
   docker-compose logs verification
   docker-compose logs frontend
   
   # Check Kubernetes pods
   kubectl get pods -n kube-credential
   kubectl logs -n kube-credential deployment/issuance-service
   ```

2. **Database issues:**
   ```bash
   # Check volume mounts
   kubectl describe pvc -n kube-credential
   
   # Check database files
   kubectl exec -n kube-credential deployment/issuance-service -- ls -la /app/data
   ```

3. **Network connectivity:**
   ```bash
   # Test service connectivity
   kubectl exec -n kube-credential deployment/frontend -- curl http://issuance-service:3001/api/health
   ```

## Contact Information

**Developer:** Senior Full-Stack Engineer  
**Company:** Zupple Labs Pvt. Ltd.  
**Email:** [Your Email]  
**Phone:** [Your Phone Number]  

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## Demo Instructions

### Local Demo

1. Start the application:
   ```bash
   docker-compose up --build
   ```

2. Open http://localhost:3000 in your browser

3. **Issue a Credential:**
   - Navigate to "Issue Credential"
   - Fill in subject (e.g., "john@example.com")
   - Fill in type (e.g., "email")
   - Add claims (e.g., key: "verified", value: "true")
   - Click "Issue Credential"
   - Note the worker ID and timestamp in the response

4. **Verify a Credential:**
   - Navigate to "Verify Credential"
   - Use the credential ID from step 3
   - Click "Verify Credential"
   - Note the verification worker ID and timestamp

5. **Test Scaling:**
   ```bash
   docker-compose up --scale issuance=3 --scale verification=3
   ```
   - Issue more credentials and observe different worker IDs

### Kubernetes Demo

1. Deploy to Kubernetes:
   ```bash
   kubectl apply -k k8s/
   ```

2. Port forward to access:
   ```bash
   kubectl port-forward -n kube-credential service/frontend-service 3000:80
   ```

3. Access http://localhost:3000 and repeat the demo steps

4. Monitor scaling:
   ```bash
   kubectl get hpa -n kube-credential
   kubectl get pods -n kube-credential
   ```

This demonstrates a production-ready microservice architecture with proper containerization, orchestration, and scaling capabilities.