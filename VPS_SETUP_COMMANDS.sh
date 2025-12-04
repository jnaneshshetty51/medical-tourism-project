#!/bin/bash
# Quick VPS Setup Commands for AstraVeda
# Run this script on your Hostinger VPS

echo "🚀 Setting up AstraVeda on Hostinger VPS..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
echo "📦 Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install other dependencies
echo "📦 Installing dependencies..."
sudo apt install -y nginx postgresql postgresql-contrib build-essential git

# Install PM2
echo "📦 Installing PM2..."
sudo npm install -g pm2

# Setup PostgreSQL
echo "🗄️  Setting up PostgreSQL..."
sudo -u postgres psql << 'EOF'
CREATE DATABASE astraveda_db;
CREATE USER astraveda_user WITH ENCRYPTED PASSWORD 'ChangeThisPassword123!';
GRANT ALL PRIVILEGES ON DATABASE astraveda_db TO astraveda_user;
ALTER DATABASE astraveda_db OWNER TO astraveda_user;
\q
EOF

# Create app directory
echo "📁 Creating application directory..."
sudo mkdir -p /var/www/astraveda
sudo chown -R $USER:$USER /var/www/astraveda

# Create log directory
sudo mkdir -p /var/log/astraveda
sudo chown -R $USER:$USER /var/log/astraveda

# Configure firewall
echo "🔒 Configuring firewall..."
sudo apt install -y ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

echo "✅ VPS setup complete!"
echo ""
echo "Next steps:"
echo "1. Upload your code to /var/www/astraveda"
echo "2. Create .env.production file"
echo "3. Run: cd /var/www/astraveda && ./deploy-vps.sh"
echo ""

