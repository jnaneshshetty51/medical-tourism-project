#!/bin/bash
# AstraVeda Git-Based Deployment Script
# Pulls from Git, builds, and deploys with zero downtime

set -e  # Exit on error

echo "╔════════════════════════════════════════════════════════╗"
echo "║     AstraVeda Deployment from Git + PostgreSQL + MinIO ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
APP_DIR=$(pwd)
BRANCH="main"

# Pre-flight checks
echo -e "${BLUE}🔍 Running pre-flight checks...${NC}"

if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: package.json not found${NC}"
    exit 1
fi

if [ ! -f ".env.production" ]; then
    echo -e "${RED}❌ Error: .env.production not found${NC}"
    echo "Create .env.production with your production settings"
    exit 1
fi

if [ ! -d ".git" ]; then
    echo -e "${RED}❌ Error: Not a git repository${NC}"
    echo "Initialize git with: git init && git remote add origin YOUR_REPO_URL"
    exit 1
fi

echo -e "${GREEN}✓ Pre-flight checks passed${NC}"
echo ""

# Show current version
echo -e "${BLUE}📌 Current version:${NC}"
git log -1 --oneline
echo ""

# Stash any local changes
echo -e "${BLUE}💾 Stashing local changes...${NC}"
git stash

# Fetch and pull latest code
echo -e "${BLUE}📥 Pulling latest code from Git (${BRANCH})...${NC}"
git fetch origin
git checkout $BRANCH
git pull origin $BRANCH

# Show what changed
echo ""
echo -e "${BLUE}📝 Recent commits:${NC}"
git log -5 --oneline --decorate
echo ""

# Install/update dependencies
echo -e "${BLUE}📦 Installing dependencies...${NC}"
npm install

# Generate Prisma Client
echo -e "${BLUE}🔧 Generating Prisma Client...${NC}"
npx prisma generate

# Run database migrations
echo -e "${BLUE}🗄️  Running database migrations...${NC}"
npx prisma migrate deploy

# Build application
echo -e "${BLUE}🏗️  Building application...${NC}"
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build failed! Rolling back...${NC}"
    git reset --hard HEAD@{1}
    echo "Run 'git pull' and check errors"
    exit 1
fi

echo -e "${GREEN}✓ Build successful${NC}"

# Create log directory if needed
sudo mkdir -p /var/log/astraveda 2>/dev/null || true
sudo chown -R $USER:$USER /var/log/astraveda 2>/dev/null || true

# Restart application with PM2
echo -e "${BLUE}🔄 Restarting application...${NC}"
if pm2 list | grep -q "astraveda"; then
    echo "Restarting existing process..."
    pm2 restart astraveda
else
    echo "Starting new process..."
    pm2 start ecosystem.config.js
    pm2 save
fi

# Wait for app to stabilize
sleep 3

# Verify services
echo ""
echo -e "${BLUE}🔍 Verifying services...${NC}"

# Check PM2
if pm2 list | grep -q "astraveda.*online"; then
    echo -e "${GREEN}✓ Application is running${NC}"
else
    echo -e "${RED}✗ Application failed to start${NC}"
    pm2 logs astraveda --lines 20 --nostream
    exit 1
fi

# Check PostgreSQL
if sudo systemctl is-active --quiet postgresql; then
    echo -e "${GREEN}✓ PostgreSQL is running${NC}"
else
    echo -e "${YELLOW}⚠ PostgreSQL may not be running${NC}"
fi

# Check MinIO
if sudo systemctl is-active --quiet minio; then
    echo -e "${GREEN}✓ MinIO is running${NC}"
else
    echo -e "${YELLOW}⚠ MinIO may not be running${NC}"
fi

# Show deployment summary
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              ✅ DEPLOYMENT SUCCESSFUL!                 ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📊 Application Status:${NC}"
pm2 status
echo ""
echo -e "${BLUE}📝 Recent Logs:${NC}"
pm2 logs astraveda --lines 15 --nostream
echo ""
echo -e "${GREEN}🌐 Your website is live at:${NC}"
echo "   • Main site: https://astraveda.in"
echo "   • Files: https://files.astraveda.in"
echo "   • MinIO Console: http://YOUR_IP:9001"
echo ""
echo -e "${YELLOW}💡 Useful commands:${NC}"
echo "   pm2 logs astraveda     - View live logs"
echo "   pm2 restart astraveda  - Restart app"
echo "   pm2 monit              - Monitor resources"
echo "   ./deploy-vps.sh        - Deploy updates"
echo ""
echo -e "${GREEN}🎉 Deployment completed at $(date)${NC}"
echo ""


