#!/bin/bash

set -e  # Exit on error

echo "========================================="
echo "  OLT Management Setup Script"
echo "========================================="

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found. Please install Python3 first."
    exit 1
fi
echo "✅ Python3 found"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    exit 1
fi
echo "✅ Node.js found"

# Check NPM
if ! command -v npm &> /dev/null; then
    echo "❌ NPM not found. Please install NPM first."
    exit 1
fi
echo "✅ NPM found"

# Check PM2
if ! command -v pm2 &> /dev/null; then
    echo "⚠️  PM2 not found. Installing PM2 globally..."
    npm install -g pm2
fi
echo "✅ PM2 found"

# Install Backend Dependencies
echo ""
echo "📦 Installing backend dependencies..."
pip3 install -r requirements.txt || pip install -r requirements.txt
echo "✅ Backend dependencies installed"

# Install Frontend Dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..
echo "✅ Frontend dependencies installed"

# Create .env if not exists
if [ ! -f .env ]; then
    echo ""
    echo "⚠️  .env file not found. Creating default .env..."
    cat > .env << EOL
SECRET_KEY=mysecretkey123
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
EOL
    echo "✅ .env file created"
else
    echo "✅ .env file already exists"
fi

# Create logs directory if not exists
mkdir -p logs

echo ""
echo "========================================="
echo "  Starting Services with PM2"
echo "========================================="

# Stop existing processes if any
pm2 delete olt-backend 2>/dev/null || true
pm2 delete olt-frontend 2>/dev/null || true

# Start Backend
echo "🚀 Starting backend..."
pm2 start "uvicorn app.main:app --host 127.0.0.1 --port 8000" --name olt-backend

# Start Frontend
echo "🚀 Starting frontend..."
cd frontend
pm2 start "npm run start" --name olt-frontend --cwd $(pwd)
cd ..

# Save PM2 configuration
pm2 save

echo ""
echo "========================================="
echo "  ✅ Setup Complete!"
echo "========================================="
echo ""
echo "📋 Service Status:"
pm2 status
echo ""
echo "📝 Useful Commands:"
echo "  pm2 status          - Check service status"
echo "  pm2 logs            - View all logs"
echo "  pm2 logs olt-backend - View backend logs"
echo "  pm2 logs olt-frontend - View frontend logs"
echo "  pm2 restart all     - Restart all services"
echo "  pm2 stop all        - Stop all services"
echo ""
echo "🌐 Access URLs:"
echo "  Backend:  http://127.0.0.1:8000"
echo "  Frontend: http://127.0.0.1:3000"
echo "  API Docs: http://127.0.0.1:8000/docs"
echo ""
