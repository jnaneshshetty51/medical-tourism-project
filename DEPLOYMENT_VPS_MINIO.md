# 🚀 Deploy AstraVeda - PostgreSQL + MinIO + Git Updates

**Domain:** astraveda.in  
**Database:** PostgreSQL  
**Storage:** MinIO  
**Deployment:** Git-based with automatic updates  

---

## 📋 ARCHITECTURE

```
┌─────────────────────────────────────────┐
│         Nginx (Port 80/443)             │
│         Reverse Proxy + SSL             │
└────────────┬────────────────────────────┘
             │
             ├─► Next.js App (Port 3000)
             │   └─► PM2 Cluster Mode
             │
             ├─► PostgreSQL (Port 5432)
             │   └─► Main Database
             │
             └─► MinIO (Port 9000/9001)
                 └─► File Storage (S3-compatible)
```

---

## 🎯 QUICK START (3 Steps)

### **STEP 1: Run VPS Setup Script** (15 minutes)

```bash
# SSH into your VPS
ssh root@your-vps-ip

# Download and run setup script
curl -fsSL https://raw.githubusercontent.com/yourusername/medical-tourism-project/main/VPS_SETUP_COMMANDS.sh | bash

# Or manually:
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs nginx postgresql postgresql-contrib git build-essential
sudo npm install -g pm2

# Install MinIO
wget https://dl.min.io/server/minio/release/linux-amd64/minio
chmod +x minio
sudo mv minio /usr/local/bin/
```

---

### **STEP 2: Setup PostgreSQL & MinIO** (10 minutes)

#### **PostgreSQL Setup:**
```bash
# Create database and user
sudo -u postgres psql << 'EOF'
CREATE DATABASE astraveda_db;
CREATE USER astraveda_user WITH ENCRYPTED PASSWORD 'YOUR_STRONG_DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE astraveda_db TO astraveda_user;
ALTER DATABASE astraveda_db OWNER TO astraveda_user;
\q
EOF
```

#### **MinIO Setup:**
```bash
# Create MinIO directories
sudo mkdir -p /var/minio/data
sudo mkdir -p /etc/minio

# Create MinIO user
sudo useradd -r minio-user -s /sbin/nologin

# Set permissions
sudo chown -R minio-user:minio-user /var/minio

# Create MinIO config
sudo nano /etc/default/minio
```

Add this configuration:
```bash
# MinIO Configuration
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=YOUR_STRONG_MINIO_PASSWORD
MINIO_VOLUMES="/var/minio/data"
MINIO_OPTS="--address :9000 --console-address :9001"
```

#### **Create MinIO Service:**
```bash
sudo nano /etc/systemd/system/minio.service
```

Add:
```ini
[Unit]
Description=MinIO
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
```

```bash
# Start MinIO
sudo systemctl daemon-reload
sudo systemctl enable minio
sudo systemctl start minio

# Check status
sudo systemctl status minio
```

#### **Configure MinIO:**
```bash
# Install MinIO Client
wget https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/

# Configure mc client
mc alias set local http://localhost:9000 minioadmin YOUR_STRONG_MINIO_PASSWORD

# Create bucket for AstraVeda
mc mb local/astraveda-files
mc policy set public local/astraveda-files

# Verify
mc ls local/
```

---

### **STEP 3: Clone from Git & Deploy** (30 minutes)

```bash
# Navigate to web directory
cd /var/www

# Clone your repository
git clone https://github.com/yourusername/medical-tourism-project.git astraveda
cd astraveda

# Create production environment file
nano .env.production
```

**Add these environment variables:**
```env
# Database
DATABASE_URL="postgresql://astraveda_user:YOUR_STRONG_DB_PASSWORD@localhost:5432/astraveda_db"

# NextAuth
NEXTAUTH_URL=https://astraveda.in
NEXTAUTH_SECRET=YOUR_NEXTAUTH_SECRET_GENERATE_WITH_OPENSSL

# MinIO Storage
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=YOUR_STRONG_MINIO_PASSWORD
MINIO_BUCKET=astraveda-files
MINIO_USE_SSL=false
# Public URL for file access
NEXT_PUBLIC_MINIO_URL=https://files.astraveda.in

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_your_key_id
RAZORPAY_KEY_SECRET=your_secret_key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=noreply@astraveda.in

# Application
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://astraveda.in
```

```bash
# Generate NextAuth secret
echo "NEXTAUTH_SECRET=$(openssl rand -base64 32)"

# Update Prisma schema for PostgreSQL
sed -i 's/provider = "sqlite"/provider = "postgresql"/' prisma/schema.prisma

# Install and build
npm install
npx prisma generate
npx prisma migrate deploy
NODE_OPTIONS="--max-old-space-size=4096" npm run build

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Run the command it outputs
```

---

## 🌐 NGINX CONFIGURATION (with MinIO)

```bash
sudo nano /etc/nginx/sites-available/astraveda.in
```

```nginx
# Main website
server {
    listen 80;
    server_name astraveda.in www.astraveda.in;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://$server_name$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name astraveda.in www.astraveda.in;
    
    ssl_certificate /etc/letsencrypt/live/astraveda.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/astraveda.in/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    client_max_body_size 100M;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# MinIO File Server (files.astraveda.in)
server {
    listen 80;
    server_name files.astraveda.in;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://$server_name$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name files.astraveda.in;
    
    ssl_certificate /etc/letsencrypt/live/astraveda.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/astraveda.in/privkey.pem;
    
    # Ignore favicon
    location = /favicon.ico {
        return 204;
        access_log off;
        log_not_found off;
    }
    
    # Proxy to MinIO
    location / {
        proxy_pass http://localhost:9000;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # MinIO specific
        proxy_connect_timeout 300;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        chunked_transfer_encoding off;
        
        # Caching for static files
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}

# MinIO Console (admin.astraveda.in/minio)
server {
    listen 80;
    server_name admin.astraveda.in;
    
    location /minio {
        proxy_pass http://localhost:9001;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-NginX-Proxy true;
        
        # WebSocket support for MinIO Console
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/astraveda.in /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🔐 SETUP SSL FOR ALL DOMAINS

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificates for all domains
sudo certbot --nginx \
  -d astraveda.in \
  -d www.astraveda.in \
  -d files.astraveda.in \
  --email your-email@gmail.com \
  --agree-tos \
  --non-interactive

# Setup auto-renewal
sudo systemctl enable certbot.timer
```

---

## 🔄 GIT-BASED DEPLOYMENT SCRIPT

Create updated deployment script:

```bash
nano /var/www/astraveda/deploy-vps.sh
```

```bash
#!/bin/bash
# AstraVeda Git-Based Deployment Script

set -e  # Exit on error

echo "🚀 Starting AstraVeda deployment from Git..."

# Configuration
APP_DIR="/var/www/astraveda"
BRANCH="main"  # or "master"

cd $APP_DIR

# Stash any local changes
echo "💾 Stashing local changes..."
git stash

# Pull latest code
echo "📥 Pulling latest code from Git..."
git fetch origin
git checkout $BRANCH
git pull origin $BRANCH

# Show what changed
echo "📝 Recent changes:"
git log -5 --oneline

# Install/update dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma Client
echo "🔧 Generating Prisma Client..."
npx prisma generate

# Run database migrations
echo "🗄️  Running database migrations..."
npx prisma migrate deploy

# Build application
echo "🏗️  Building application..."
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed! Rolling back..."
    git reset --hard HEAD@{1}
    exit 1
fi

# Restart application
echo "🔄 Restarting application..."
pm2 restart astraveda || pm2 start ecosystem.config.js

# Wait for app to start
sleep 3

# Check status
echo ""
echo "✅ Deployment complete!"
echo ""
pm2 status
echo ""
echo "📝 Recent logs:"
pm2 logs astraveda --lines 20 --nostream
echo ""
echo "🌐 Website: https://astraveda.in"
echo "📁 Files: https://files.astraveda.in"
echo ""
```

```bash
chmod +x deploy-vps.sh
```

---

## 📦 MINIO CONFIGURATION IN CODE

Update your file upload utilities to use MinIO:

```bash
nano /var/www/astraveda/src/lib/minio.ts
```

```typescript
// src/lib/minio.ts
import { Client } from 'minio';

const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000'),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

const BUCKET_NAME = process.env.MINIO_BUCKET || 'astraveda-files';

// Initialize bucket
export async function ensureBucket() {
  const exists = await minioClient.bucketExists(BUCKET_NAME);
  if (!exists) {
    await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
    // Set public read policy
    const policy = {
      Version: '2012-10-17',
      Statement: [{
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`]
      }]
    };
    await minioClient.setBucketPolicy(BUCKET_NAME, JSON.stringify(policy));
  }
}

// Upload file
export async function uploadFile(
  file: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  await ensureBucket();
  await minioClient.putObject(BUCKET_NAME, fileName, file, {
    'Content-Type': contentType,
  });
  
  // Return public URL
  const publicUrl = process.env.NEXT_PUBLIC_MINIO_URL || 'http://localhost:9000';
  return `${publicUrl}/${BUCKET_NAME}/${fileName}`;
}

// Get file URL
export function getFileUrl(fileName: string): string {
  const publicUrl = process.env.NEXT_PUBLIC_MINIO_URL || 'http://localhost:9000';
  return `${publicUrl}/${BUCKET_NAME}/${fileName}`;
}

// Delete file
export async function deleteFile(fileName: string): Promise<void> {
  await minioClient.removeObject(BUCKET_NAME, fileName);
}

export default minioClient;
```

---

## 🔧 UPDATED ENVIRONMENT VARIABLES

```bash
nano .env.production
```

```env
# ============================================
# DATABASE (PostgreSQL)
# ============================================
DATABASE_URL="postgresql://astraveda_user:YOUR_DB_PASSWORD@localhost:5432/astraveda_db"

# ============================================
# MINIO STORAGE
# ============================================
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=YOUR_STRONG_MINIO_PASSWORD
MINIO_BUCKET=astraveda-files
MINIO_USE_SSL=false
NEXT_PUBLIC_MINIO_URL=https://files.astraveda.in

# For internal use
MINIO_INTERNAL_URL=http://localhost:9000

# ============================================
# NEXTAUTH
# ============================================
NEXTAUTH_URL=https://astraveda.in
NEXTAUTH_SECRET=YOUR_NEXTAUTH_SECRET

# ============================================
# RAZORPAY
# ============================================
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_your_key_id
RAZORPAY_KEY_SECRET=your_secret_key

# ============================================
# EMAIL
# ============================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=noreply@astraveda.in

# ============================================
# APPLICATION
# ============================================
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://astraveda.in
```

---

## 📦 INSTALL MINIO CLIENT IN PROJECT

```bash
cd /var/www/astraveda

# Add MinIO client to package.json
npm install minio

# Add to your package.json dependencies:
# "minio": "^7.1.3"
```

---

## 🔄 GIT-BASED WORKFLOW

### **Initial Setup on VPS:**

```bash
# 1. Clone repository
cd /var/www
git clone https://github.com/yourusername/medical-tourism-project.git astraveda
cd astraveda

# 2. Create .env.production (don't commit this!)
nano .env.production
# Add all your environment variables

# 3. Run first deployment
./deploy-vps.sh
```

### **To Deploy Updates:**

**From Your Local Machine:**
```bash
# 1. Make changes to code
# 2. Commit changes
git add .
git commit -m "Your update message"
git push origin main

# 3. Deploy to VPS
ssh root@your-vps-ip "cd /var/www/astraveda && ./deploy-vps.sh"

# Or create a webhook for automatic deployment (see below)
```

---

## 🎣 AUTOMATIC DEPLOYMENT WITH WEBHOOK

### **Setup Webhook Server:**

```bash
cd /var/www/astraveda
nano webhook-server.js
```

```javascript
const http = require('http');
const crypto = require('crypto');
const { exec } = require('child_process');

const SECRET = 'your-webhook-secret';  // Change this!
const PORT = 9999;

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/deploy') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      // Verify signature (for GitHub)
      const signature = req.headers['x-hub-signature-256'];
      if (signature) {
        const hmac = crypto.createHmac('sha256', SECRET);
        const digest = 'sha256=' + hmac.update(body).digest('hex');
        
        if (signature !== digest) {
          res.writeHead(401);
          res.end('Invalid signature');
          return;
        }
      }
      
      console.log('Webhook received, starting deployment...');
      
      exec('cd /var/www/astraveda && ./deploy-vps.sh', (error, stdout, stderr) => {
        if (error) {
          console.error(`Error: ${error}`);
          res.writeHead(500);
          res.end('Deployment failed');
          return;
        }
        console.log(stdout);
        res.writeHead(200);
        res.end('Deployment successful');
      });
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
}).listen(PORT);

console.log(`Webhook server listening on port ${PORT}`);
```

```bash
# Start webhook server
pm2 start webhook-server.js --name astraveda-webhook
pm2 save

# Allow port in firewall
sudo ufw allow 9999
```

### **Configure GitHub Webhook:**

1. Go to your GitHub repository
2. Settings → Webhooks → Add webhook
3. **Payload URL:** `http://your-vps-ip:9999/deploy`
4. **Content type:** `application/json`
5. **Secret:** (same as in webhook-server.js)
6. **Events:** Just the push event
7. **Active:** ✓ Check

Now every time you push to GitHub, it auto-deploys! 🎉

---

## 🗄️ DATABASE MIGRATIONS

### **Run Migrations:**
```bash
cd /var/www/astraveda
npx prisma migrate deploy
```

### **Create New Migration:**
```bash
# On your local machine
npx prisma migrate dev --name your_migration_name

# Commit migration files
git add prisma/migrations
git commit -m "Add migration: your_migration_name"
git push

# Auto-deployed via webhook or manual deploy
```

---

## 💾 BACKUP STRATEGY

### **Automated Backups:**

```bash
sudo nano /home/backups/backup-astraveda.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/backups/astraveda"
mkdir -p $BACKUP_DIR

# Backup PostgreSQL
pg_dump -U astraveda_user astraveda_db | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup MinIO data
tar -czf $BACKUP_DIR/minio_$DATE.tar.gz /var/minio/data

# Keep only last 7 days
find $BACKUP_DIR -name "db_*.sql.gz" -mtime +7 -delete
find $BACKUP_DIR -name "minio_*.tar.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
chmod +x /home/backups/backup-astraveda.sh

# Schedule daily backups at 2 AM
(crontab -l 2>/dev/null; echo "0 2 * * * /home/backups/backup-astraveda.sh") | crontab -
```

---

## 📊 MONITORING COMMANDS

### **Check Services:**
```bash
# Application
pm2 status
pm2 logs astraveda

# Database
sudo systemctl status postgresql
sudo -u postgres psql -d astraveda_db -c "\dt"

# MinIO
sudo systemctl status minio
mc admin info local

# Nginx
sudo systemctl status nginx
sudo nginx -t
```

### **Resource Usage:**
```bash
# CPU & Memory
pm2 monit

# Disk space
df -h

# Database size
sudo -u postgres psql -d astraveda_db -c "SELECT pg_size_pretty(pg_database_size('astraveda_db'));"

# MinIO usage
mc du local/astraveda-files
```

---

## 🔒 SECURITY CHECKLIST

- [ ] Strong PostgreSQL password set
- [ ] Strong MinIO password set
- [ ] NextAuth secret generated (32+ characters)
- [ ] Firewall configured (UFW)
- [ ] SSL certificates installed
- [ ] Fail2ban installed (optional)
- [ ] Regular backups scheduled
- [ ] SSH key authentication (recommended)
- [ ] Disable root SSH login (recommended)

---

## 🌐 DNS CONFIGURATION

**In Hostinger DNS Manager, add:**

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | @ | YOUR_VPS_IP | 14400 |
| A | www | YOUR_VPS_IP | 14400 |
| A | files | YOUR_VPS_IP | 14400 |
| A | admin | YOUR_VPS_IP | 14400 |

---

## 🎯 DEPLOYMENT WORKFLOW

### **Daily Development:**

```bash
# On your local machine
git add .
git commit -m "Update feature X"
git push origin main

# On VPS (automatically via webhook or manually)
cd /var/www/astraveda && ./deploy-vps.sh
```

### **Zero-Downtime Deployment:**
PM2 cluster mode ensures no downtime during updates!

---

## 📈 PERFORMANCE OPTIMIZATION

### **1. Enable Nginx Caching:**
```nginx
# Add to nginx config
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=astraveda_cache:10m max_size=1g inactive=60m;

location /_next/static {
    proxy_cache astraveda_cache;
    proxy_cache_valid 200 60m;
}
```

### **2. PostgreSQL Tuning:**
```bash
sudo nano /etc/postgresql/*/main/postgresql.conf

# Adjust based on your RAM
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
```

### **3. PM2 Optimization:**
```javascript
// ecosystem.config.js
instances: 'max',  // Use all CPU cores
exec_mode: 'cluster',
max_memory_restart: '1G'
```

---

## 🎊 SUMMARY

**Your Stack:**
- ✅ **Frontend:** Next.js 14 (React)
- ✅ **Backend:** Next.js API Routes
- ✅ **Database:** PostgreSQL (production-grade)
- ✅ **Storage:** MinIO (S3-compatible)
- ✅ **Process Manager:** PM2 (cluster mode)
- ✅ **Web Server:** Nginx (reverse proxy)
- ✅ **SSL:** Let's Encrypt (free)
- ✅ **Deployment:** Git-based with auto-updates

**Benefits:**
- ✅ Scalable and performant
- ✅ Zero-downtime deployments
- ✅ Automatic backups
- ✅ Git-based workflow
- ✅ S3-compatible storage
- ✅ Production-ready

---

## 🚀 READY TO DEPLOY!

Follow these steps:
1. Setup VPS (15 min)
2. Setup PostgreSQL & MinIO (15 min)
3. Clone from Git & Deploy (30 min)
4. Configure Nginx & SSL (10 min)
5. Test & Verify (10 min)

**Total Time: ~1.5 hours**

**Result: Live website at https://astraveda.in** 🌍✨

---

*Your medical tourism platform with PostgreSQL + MinIO + Git deployment is ready to go live!*

