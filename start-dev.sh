#!/bin/bash

echo "🚀 Starting Kube Credential Development Environment"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Install dependencies
echo "📦 Installing dependencies..."

echo "Installing issuance service dependencies..."
cd backend/issuance-service
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ../..

echo "Installing verification service dependencies..."
cd backend/verification-service
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ../..

echo "Installing frontend dependencies..."
cd frontend
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ..

echo "✅ All dependencies installed!"

echo ""
echo "🎯 To start the application, open 3 separate terminals and run:"
echo ""
echo "Terminal 1 (Issuance Service):"
echo "  cd backend/issuance-service && npm run dev"
echo ""
echo "Terminal 2 (Verification Service):"
echo "  cd backend/verification-service && npm run dev"
echo ""
echo "Terminal 3 (Frontend):"
echo "  cd frontend && npm run dev"
echo ""
echo "Then open your browser to:"
echo "  🌐 http://localhost:3000 - Main Application"
echo "  🔧 http://localhost:3001/api/health - Issuance Service Health"
echo "  🔧 http://localhost:3002/api/health - Verification Service Health"
echo ""
echo "📖 For more details, see README.md"
