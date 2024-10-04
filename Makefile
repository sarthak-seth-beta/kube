# Makefile for Kube Credential

.PHONY: help build test clean docker-build docker-up docker-down k8s-deploy k8s-delete

# Default target
help:
	@echo "Available targets:"
	@echo "  build         - Build all services"
	@echo "  test          - Run all tests"
	@echo "  clean         - Clean build artifacts"
	@echo "  docker-build  - Build Docker images"
	@echo "  docker-up     - Start services with Docker Compose"
	@echo "  docker-down   - Stop services"
	@echo "  k8s-deploy    - Deploy to Kubernetes"
	@echo "  k8s-delete    - Delete from Kubernetes"

# Build all services
build:
	@echo "Building issuance service..."
	cd backend/issuance-service && npm run build
	@echo "Building verification service..."
	cd backend/verification-service && npm run build
	@echo "Building frontend..."
	cd frontend && npm run build

# Run all tests
test:
	@echo "Testing issuance service..."
	cd backend/issuance-service && npm test
	@echo "Testing verification service..."
	cd backend/verification-service && npm test
	@echo "Testing frontend..."
	cd frontend && npm test

# Clean build artifacts
clean:
	@echo "Cleaning build artifacts..."
	rm -rf backend/issuance-service/dist
	rm -rf backend/verification-service/dist
	rm -rf frontend/dist
	rm -rf backend/issuance-service/coverage
	rm -rf backend/verification-service/coverage
	rm -rf frontend/coverage

# Build Docker images
docker-build:
	@echo "Building Docker images..."
	docker build -t kube-credential-issuance:latest ./backend/issuance-service
	docker build -t kube-credential-verification:latest ./backend/verification-service
	docker build -t kube-credential-frontend:latest ./frontend

# Start services with Docker Compose
docker-up:
	@echo "Starting services with Docker Compose..."
	docker-compose up --build

# Stop services
docker-down:
	@echo "Stopping services..."
	docker-compose down

# Deploy to Kubernetes
k8s-deploy:
	@echo "Deploying to Kubernetes..."
	kubectl apply -k k8s/

# Delete from Kubernetes
k8s-delete:
	@echo "Deleting from Kubernetes..."
	kubectl delete -k k8s/

# Install dependencies
install:
	@echo "Installing dependencies..."
	cd backend/issuance-service && npm install
	cd backend/verification-service && npm install
	cd frontend && npm install

# Development mode
dev:
	@echo "Starting development mode..."
	docker-compose -f docker-compose.dev.yml up --build

# Scale services
scale:
	@echo "Scaling services..."
	docker-compose up --scale issuance=3 --scale verification=3

# Health check
health:
	@echo "Checking service health..."
	@curl -s http://localhost:3001/api/health | jq .
	@curl -s http://localhost:3002/api/health | jq .
	@curl -s http://localhost:3000/health
