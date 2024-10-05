#!/bin/bash

echo "🛑 Stopping Kube Credential - All Services"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to stop service by PID file
stop_service() {
    local service_name=$1
    local pid_file=$2
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 "$pid" 2>/dev/null; then
            echo -e "${YELLOW}Stopping $service_name (PID: $pid)...${NC}"
            kill "$pid" 2>/dev/null
            sleep 1
            if kill -0 "$pid" 2>/dev/null; then
                echo -e "${YELLOW}Force stopping $service_name...${NC}"
                kill -9 "$pid" 2>/dev/null
            fi
            echo -e "${GREEN}✅ $service_name stopped${NC}"
        else
            echo -e "${BLUE}ℹ️  $service_name was not running${NC}"
        fi
        rm -f "$pid_file"
    else
        echo -e "${BLUE}ℹ️  No PID file found for $service_name${NC}"
    fi
}

# Stop services using PID files
stop_service "Issuance Service" "logs/issuance.pid"
stop_service "Verification Service" "logs/verification.pid"
stop_service "Frontend" "logs/frontend.pid"

# Kill any remaining processes
echo -e "${BLUE}🧹 Cleaning up any remaining processes...${NC}"
pkill -f "ts-node src/index.ts" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# Clean up log files
if [ -d "logs" ]; then
    echo -e "${BLUE}📝 Cleaning up log files...${NC}"
    rm -f logs/*.pid
    echo -e "${GREEN}✅ Log files cleaned${NC}"
fi

echo ""
echo -e "${GREEN}🎉 All services stopped successfully!${NC}"
echo ""
echo -e "${BLUE}💡 To start again: ./start-all.sh${NC}"
