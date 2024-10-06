# Quick Start Guide

## One-Command Setup

### Option 1: Using the Script (Recommended)
```bash
./start-all.sh
```

### Option 2: Using npm
```bash
npm start
```

### Option 3: Using make
```bash
make dev
```

## Stop All Services
```bash
./stop-all.sh
# or
npm run stop
```

## What the Script Does

1. ✅ **Checks Node.js installation**
2. 📁 **Creates data directories**
3. 📦 **Installs dependencies** (if needed)
4. 🧹 **Cleans up existing processes**
5. 🚀 **Starts all 3 services:**
   - Issuance Service (port 3001)
   - Verification Service (port 3002)
   - Frontend (port 3000 or next available)
6. ⏳ **Waits for services to be ready**
7. 🌐 **Opens browser automatically**
8. 📝 **Shows live logs**

## Access Points

- **Main App:** http://localhost:3000 (or next available port)
- **Issuance API:** http://localhost:3001/api/health
- **Verification API:** http://localhost:3002/api/health

## View Logs

```bash
# All logs
tail -f logs/*.log

# Individual services
tail -f logs/issuance.log
tail -f logs/verification.log
tail -f logs/frontend.log
```

## Demo Flow

1. **Issue a Credential:**
   - Go to "Issue Credential" page
   - Enter subject: `test@example.com`
   - Enter type: `email`
   - Add claims: `verified: true`
   - Click "Issue Credential"

2. **Verify the Credential:**
   - Go to "Verify Credential" page
   - Use the credential ID from step 1
   - Click "Verify Credential"
   - See successful verification!

## Troubleshooting

### Port Already in Use
The script automatically finds available ports if 3000-3002 are busy.

### Services Won't Start
```bash
# Check if Node.js is installed
node --version

# Install dependencies manually
npm run install-all

# Check logs
tail -f logs/*.log
```

### Clean Restart
```bash
./stop-all.sh
npm run clean
./start-all.sh
```

## That's It!

The script handles everything automatically. Just run `./start-all.sh` and you're ready to demo the microservice architecture!