#!/bin/bash

echo "🚀 Starting Kube Credential - All Services"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if a port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0  # Port is in use
    else
        return 1  # Port is free
    fi
}

# Function to wait for service to be ready
wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=30
    local attempt=1

    echo -e "${YELLOW}⏳ Waiting for $service_name to be ready...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ $service_name is ready!${NC}"
            return 0
        fi
        echo -n "."
        sleep 1
        attempt=$((attempt + 1))
    done
    
    echo -e "${RED}❌ $service_name failed to start after $max_attempts seconds${NC}"
    return 1
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js found: $(node --version)${NC}"

# Create data directories
echo -e "${BLUE}📁 Creating data directories...${NC}"
mkdir -p backend/issuance-service/data
mkdir -p backend/verification-service/data

# Install dependencies if needed
echo -e "${BLUE}📦 Checking dependencies...${NC}"

if [ ! -d "backend/issuance-service/node_modules" ]; then
    echo -e "${YELLOW}Installing issuance service dependencies...${NC}"
    cd backend/issuance-service && npm install && cd ../..
fi

if [ ! -d "backend/verification-service/node_modules" ]; then
    echo -e "${YELLOW}Installing verification service dependencies...${NC}"
    cd backend/verification-service && npm install && cd ../..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    cd frontend && npm install && cd ..
fi

# Kill any existing processes on our ports
echo -e "${BLUE}🧹 Cleaning up existing processes...${NC}"
pkill -f "ts-node src/index.ts" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# Create logs directory
mkdir -p logs

# Start services in background
echo -e "${BLUE}🚀 Starting services...${NC}"

echo -e "${YELLOW}Starting Issuance Service (port 3001)...${NC}"
cd backend/issuance-service
npm run dev > ../../logs/issuance.log 2>&1 &
ISSUANCE_PID=$!
cd ../..

echo -e "${YELLOW}Starting Verification Service (port 3002)...${NC}"
cd backend/verification-service
npm run dev > ../../logs/verification.log 2>&1 &
VERIFICATION_PID=$!
cd ../..

echo -e "${YELLOW}Starting Frontend (port 3000)...${NC}"
cd frontend
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for services to be ready
wait_for_service "http://localhost:3001/api/health" "Issuance Service"
wait_for_service "http://localhost:3002/api/health" "Verification Service"
wait_for_service "http://localhost:3000" "Frontend"

# Get the actual frontend port (in case 3000 was busy)
FRONTEND_PORT=$(lsof -ti:3000,3001,3002,3003 | head -1 | xargs lsof -p | grep LISTEN | grep -E ':(3000|3001|3002|3003)' | awk '{print $9}' | cut -d: -f2 | sort -u | tail -1)

if [ -z "$FRONTEND_PORT" ]; then
    FRONTEND_PORT="3000"
fi

# Open browser
echo -e "${GREEN}🌐 Opening browser...${NC}"
sleep 2
open "http://localhost:$FRONTEND_PORT"

# Save PIDs for cleanup
echo $ISSUANCE_PID > logs/issuance.pid
echo $VERIFICATION_PID > logs/verification.pid
echo $FRONTEND_PID > logs/frontend.pid

echo ""
echo -e "${GREEN}🎉 All services are running!${NC}"
echo ""
echo -e "${BLUE}📊 Service Status:${NC}"
echo -e "  • Frontend:        http://localhost:$FRONTEND_PORT"
echo -e "  • Issuance API:    http://localhost:3001"
echo -e "  • Verification API: http://localhost:3002"
echo ""
echo -e "${BLUE}📝 Logs:${NC}"
echo -e "  • Issuance:        tail -f logs/issuance.log"
echo -e "  • Verification:    tail -f logs/verification.log"
echo -e "  • Frontend:        tail -f logs/frontend.log"
echo ""
echo -e "${YELLOW}🛑 To stop all services: ./stop-all.sh${NC}"
echo -e "${YELLOW}📖 For more info: cat README.md${NC}"
echo ""

# Keep script running and show logs
echo -e "${BLUE}📋 Live logs (Ctrl+C to exit):${NC}"
echo "=================================="

# Function to cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}🛑 Stopping all services...${NC}"
    if [ -f logs/issuance.pid ]; then
        kill $(cat logs/issuance.pid) 2>/dev/null || true
        rm logs/issuance.pid
    fi
    if [ -f logs/verification.pid ]; then
        kill $(cat logs/verification.pid) 2>/dev/null || true
        rm logs/verification.pid
    fi
    if [ -f logs/frontend.pid ]; then
        kill $(cat logs/frontend.pid) 2>/dev/null || true
        rm logs/frontend.pid
    fi
    echo -e "${GREEN}✅ All services stopped.${NC}"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Show live logs
tail -f logs/*.log 2>/dev/null || echo "No logs available yet. Services are starting..."
