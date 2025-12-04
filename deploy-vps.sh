#!/bin/bash
# AstraVeda VPS Deployment Script
# For deploying to astraveda.in on Hostinger VPS

set -e  # Exit on error

echo "🚀 Starting AstraVeda deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="/var/www/astraveda"
LOG_DIR="/var/log/astraveda"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: package.json not found. Are you in the project directory?${NC}"
    exit 1
fi

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo -e "${YELLOW}⚠️  Warning: .env.production not found!${NC}"
    echo "Please create .env.production with your production environment variables."
    echo "You can copy from .env.production.example"
    exit 1
fi

echo -e "${GREEN}✓ Pre-flight checks passed${NC}"

# Pull latest code (if using git)
if [ -d ".git" ]; then
    echo "📥 Pulling latest code from repository..."
    git pull origin main || echo "Skipping git pull..."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install --production=false

# Generate Prisma Client
echo "🔧 Generating Prisma Client..."
npx prisma generate

# Run database migrations
echo "🗄️  Running database migrations..."
npx prisma migrate deploy

# Build Next.js application
echo "🏗️  Building Next.js application..."
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Build successful${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi

# Create log directory if it doesn't exist
sudo mkdir -p $LOG_DIR
sudo chown -R $USER:$USER $LOG_DIR

# Restart application with PM2
echo "🔄 Restarting application..."
if pm2 list | grep -q "astraveda"; then
    pm2 restart astraveda
else
    pm2 start ecosystem.config.js
    pm2 save
fi

# Wait a moment for app to start
sleep 3

# Check PM2 status
echo ""
echo "📊 Application Status:"
pm2 status

# Show recent logs
echo ""
echo "📝 Recent Logs:"
pm2 logs astraveda --lines 20 --nostream

echo ""
echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo ""
echo "🌐 Your website should now be live at: https://astraveda.in"
echo ""
echo "Useful commands:"
echo "  pm2 logs astraveda        - View application logs"
echo "  pm2 restart astraveda     - Restart application"
echo "  pm2 status                - Check status"
echo "  pm2 monit                 - Monitor resources"
echo ""

