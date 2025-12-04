#!/bin/bash
# Complete VPS Setup for AstraVeda with PostgreSQL + MinIO
# Run this on your Hostinger VPS

set -e

echo "╔════════════════════════════════════════════════════════╗"
echo "║   AstraVeda VPS Setup - PostgreSQL + MinIO + PM2      ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}📦 Step 1: Updating system packages...${NC}"
sudo apt update && sudo apt upgrade -y

echo -e "${BLUE}📦 Step 2: Installing Node.js 20...${NC}"
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

echo -e "${BLUE}📦 Step 3: Installing dependencies...${NC}"
sudo apt install -y nginx postgresql postgresql-contrib git build-essential wget curl

echo -e "${BLUE}📦 Step 4: Installing PM2...${NC}"
sudo npm install -g pm2

echo -e "${GREEN}✓ Node.js $(node --version) installed${NC}"
echo -e "${GREEN}✓ npm $(npm --version) installed${NC}"
echo -e "${GREEN}✓ PM2 installed${NC}"

echo -e "${BLUE}🗄️  Step 5: Setting up PostgreSQL...${NC}"
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql << 'EOSQL'
-- Drop if exists (for clean setup)
DROP DATABASE IF EXISTS astraveda_db;
DROP USER IF EXISTS astraveda_user;

-- Create fresh
CREATE DATABASE astraveda_db;
CREATE USER astraveda_user WITH ENCRYPTED PASSWORD 'ChangeThisPassword123!';
GRANT ALL PRIVILEGES ON DATABASE astraveda_db TO astraveda_user;
ALTER DATABASE astraveda_db OWNER TO astraveda_user;

-- Show success
\l astraveda_db
EOSQL

echo -e "${GREEN}✓ PostgreSQL database created${NC}"
echo -e "${YELLOW}⚠️  Remember to change the password in .env.production!${NC}"

echo -e "${BLUE}💾 Step 6: Installing MinIO...${NC}"
# Download MinIO
cd /tmp
wget -q https://dl.min.io/server/minio/release/linux-amd64/minio
chmod +x minio
sudo mv minio /usr/local/bin/

# Download MinIO Client
wget -q https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/

# Create directories
sudo mkdir -p /var/minio/data
sudo mkdir -p /etc/minio

# Create MinIO user
sudo useradd -r minio-user -s /sbin/nologin || true

# Set permissions
sudo chown -R minio-user:minio-user /var/minio

# Create MinIO configuration
sudo tee /etc/default/minio > /dev/null << 'MINIOCONF'
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=ChangeThisMinIOPassword123!
MINIO_VOLUMES="/var/minio/data"
MINIO_OPTS="--address :9000 --console-address :9001"
MINIOCONF

# Create systemd service
sudo tee /etc/systemd/system/minio.service > /dev/null << 'MINIOSERVICE'
[Unit]
Description=MinIO Object Storage
Documentation=https://docs.min.io
Wants=network-online.target
After=network-online.target
AssertFileIsExecutable=/usr/local/bin/minio

[Service]
WorkingDirectory=/var/minio
User=minio-user
Group=minio-user
EnvironmentFile=/etc/default/minio
ExecStart=/usr/local/bin/minio server $MINIO_OPTS $MINIO_VOLUMES
Restart=always
LimitNOFILE=65536
TasksMax=infinity
TimeoutStopSec=infinity
SendSIGKILL=no

[Install]
WantedBy=multi-user.target
MINIOSERVICE

# Start MinIO
sudo systemctl daemon-reload
sudo systemctl enable minio
sudo systemctl start minio

# Wait for MinIO to start
sleep 3

# Configure MinIO client
mc alias set local http://localhost:9000 minioadmin ChangeThisMinIOPassword123!

# Create bucket
mc mb local/astraveda-files 2>/dev/null || true
mc policy set public local/astraveda-files

echo -e "${GREEN}✓ MinIO installed and configured${NC}"
echo -e "${YELLOW}⚠️  MinIO Console: http://YOUR_VPS_IP:9001${NC}"
echo -e "${YELLOW}⚠️  Remember to change MinIO password!${NC}"

echo -e "${BLUE}🔒 Step 7: Configuring firewall...${NC}"
sudo apt install -y ufw
sudo ufw --force default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw allow 9999  # Webhook (optional)
sudo ufw --force enable

echo -e "${GREEN}✓ Firewall configured${NC}"

# Create directories
echo -e "${BLUE}📁 Step 8: Creating directories...${NC}"
sudo mkdir -p /var/www/astraveda
sudo mkdir -p /var/log/astraveda
sudo mkdir -p /home/backups/astraveda
sudo chown -R $USER:$USER /var/www/astraveda
sudo chown -R $USER:$USER /var/log/astraveda

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║           ✅ VPS SETUP COMPLETE!                       ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo "   1. Clone your Git repository to /var/www/astraveda"
echo "   2. Create .env.production with your credentials"
echo "   3. Run: cd /var/www/astraveda && ./deploy-vps.sh"
echo ""
echo -e "${YELLOW}⚠️  Important Passwords to Change:${NC}"
echo "   • PostgreSQL: Change 'ChangeThisPassword123!' in .env.production"
echo "   • MinIO: Change password in /etc/default/minio and .env.production"
echo "   • NextAuth: Generate with: openssl rand -base64 32"
echo ""
echo -e "${YELLOW}🌐 Service URLs:${NC}"
echo "   • PostgreSQL: localhost:5432"
echo "   • MinIO API: localhost:9000"
echo "   • MinIO Console: http://YOUR_VPS_IP:9001"
echo ""
echo -e "${GREEN}Ready to deploy AstraVeda! 🚀${NC}"
echo ""
