# Hostinger VPS Setup Guide
## PostgreSQL + MinIO Configuration

This guide will help you set up PostgreSQL database and MinIO object storage on your Hostinger VPS for the Medical Tourism Platform.

---

## 📋 Prerequisites

- Hostinger VPS with root/SSH access
- Ubuntu 20.04/22.04 or similar Linux distribution
- Domain name (optional, for SSL)
- Basic knowledge of Linux commands

---

## 🗄️ Part 1: PostgreSQL Setup

### Step 1: Update System

```bash
sudo apt update
sudo apt upgrade -y
```

### Step 2: Install PostgreSQL

```bash
# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Check PostgreSQL version
psql --version

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Step 3: Configure PostgreSQL

```bash
# Switch to postgres user
sudo -u postgres psql

# Inside PostgreSQL prompt, run:
CREATE DATABASE medical_tourism;
CREATE USER medtourism_user WITH ENCRYPTED PASSWORD 'YOUR_STRONG_PASSWORD_HERE';
GRANT ALL PRIVILEGES ON DATABASE medical_tourism TO medtourism_user;
ALTER DATABASE medical_tourism OWNER TO medtourism_user;
\q
```

### Step 4: Configure PostgreSQL for Remote Access (Optional)

```bash
# Edit PostgreSQL config
sudo nano /etc/postgresql/*/main/postgresql.conf

# Find and uncomment/modify:
listen_addresses = 'localhost'  # Change to '*' for remote access, or keep 'localhost' for local only

# Edit pg_hba.conf for authentication
sudo nano /etc/postgresql/*/main/pg_hba.conf

# Add this line (for local connections):
host    medical_tourism    medtourism_user    127.0.0.1/32    md5

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Step 5: Test Connection

```bash
# Test local connection
psql -U medtourism_user -d medical_tourism -h localhost

# If successful, you'll see:
# medical_tourism=>
```

### Step 6: Create Backup Script

```bash
# Create backup directory
sudo mkdir -p /var/backups/postgresql
sudo chown postgres:postgres /var/backups/postgresql

# Create backup script
sudo nano /usr/local/bin/pg_backup.sh
```

Add this content:

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/postgresql"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="medical_tourism"
DB_USER="medtourism_user"

# Create backup
pg_dump -U $DB_USER -h localhost $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Keep only last 7 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/pg_backup.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
# Add this line:
0 2 * * * /usr/local/bin/pg_backup.sh
```

---

## 📦 Part 2: MinIO Setup

### Step 1: Create MinIO User and Directories

```bash
# Create minio user
sudo useradd -r -s /bin/false minio-user

# Create data directory
sudo mkdir -p /opt/minio/data
sudo mkdir -p /opt/minio/config

# Set ownership
sudo chown -R minio-user:minio-user /opt/minio
```

### Step 2: Download and Install MinIO

```bash
# Download MinIO binary
cd /tmp
wget https://dl.min.io/server/minio/release/linux-amd64/minio
chmod +x minio
sudo mv minio /usr/local/bin/

# Verify installation
minio --version
```

### Step 3: Create MinIO Service

```bash
# Create systemd service file
sudo nano /etc/systemd/system/minio.service
```

Add this content:

```ini
[Unit]
Description=MinIO Object Storage
After=network.target

[Service]
Type=simple
User=minio-user
Group=minio-user
Environment="MINIO_ROOT_USER=YOUR_MINIO_ACCESS_KEY"
Environment="MINIO_ROOT_PASSWORD=YOUR_MINIO_SECRET_KEY"
ExecStart=/usr/local/bin/minio server /opt/minio/data --console-address ":9001"
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

**⚠️ IMPORTANT:** Replace `YOUR_MINIO_ACCESS_KEY` and `YOUR_MINIO_SECRET_KEY` with strong credentials!

### Step 4: Start MinIO Service

```bash
# Reload systemd
sudo systemctl daemon-reload

# Start MinIO
sudo systemctl start minio

# Enable on boot
sudo systemctl enable minio

# Check status
sudo systemctl status minio
```

### Step 5: Configure Firewall

```bash
# Allow MinIO ports
sudo ufw allow 9000/tcp  # MinIO API
sudo ufw allow 9001/tcp  # MinIO Console
sudo ufw reload
```

### Step 6: Access MinIO Console

Open your browser and go to:
```
http://YOUR_VPS_IP:9001
```

Login with:
- Username: `YOUR_MINIO_ACCESS_KEY`
- Password: `YOUR_MINIO_SECRET_KEY`

### Step 7: Create Buckets in MinIO Console

1. Login to MinIO Console
2. Click "Buckets" → "Create Bucket"
3. Create these buckets:
   - `documents` (for medical documents)
   - `images` (for images)
   - `avatars` (for user avatars)

### Step 8: Set Bucket Policies (Optional - for public access)

For each bucket, you can set policies:
- Go to Bucket → Access Policy
- Set to "Public" if you want direct access
- Or keep "Private" and use presigned URLs

---

## 🔒 Part 3: Nginx Reverse Proxy (Recommended)

### Step 1: Install Nginx

```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Step 2: Configure Nginx for MinIO

```bash
sudo nano /etc/nginx/sites-available/minio
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name storage.yourdomain.com;  # Replace with your domain

    # MinIO API
    location / {
        proxy_pass http://localhost:9000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

# MinIO Console (optional, separate subdomain)
server {
    listen 80;
    server_name minio-console.yourdomain.com;  # Replace with your domain

    location / {
        proxy_pass http://localhost:9001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/minio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Step 3: Install SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d storage.yourdomain.com -d minio-console.yourdomain.com

# Auto-renewal is set up automatically
```

---

## 🔐 Part 4: Security Hardening

### PostgreSQL Security

```bash
# Edit postgresql.conf
sudo nano /etc/postgresql/*/main/postgresql.conf

# Recommended settings:
max_connections = 100
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 4MB
min_wal_size = 1GB
max_wal_size = 4GB

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### MinIO Security

```bash
# Set proper file permissions
sudo chmod 600 /etc/systemd/system/minio.service

# Create firewall rules (if not using UFW)
# Only allow necessary ports
```

### General Security

```bash
# Update system regularly
sudo apt update && sudo apt upgrade -y

# Install fail2ban
sudo apt install fail2ban -y
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

## 📝 Part 5: Environment Variables

Create a `.env` file on your VPS with these variables:

```bash
# Database
DATABASE_URL="postgresql://medtourism_user:YOUR_PASSWORD@localhost:5432/medical_tourism?schema=public"

# MinIO
MINIO_ENDPOINT="localhost"  # Or your domain if using Nginx
MINIO_PORT="9000"
MINIO_USE_SSL="false"  # Set to "true" if using SSL
MINIO_ACCESS_KEY="YOUR_MINIO_ACCESS_KEY"
MINIO_SECRET_KEY="YOUR_MINIO_SECRET_KEY"
MINIO_BUCKET_DOCUMENTS="documents"
MINIO_BUCKET_IMAGES="images"
MINIO_BUCKET_AVATARS="avatars"

# If using Nginx with domain:
# MINIO_ENDPOINT="storage.yourdomain.com"
# MINIO_PORT="80"  # or 443 for HTTPS
# MINIO_USE_SSL="true"
```

---

## 🧪 Part 6: Testing

### Test PostgreSQL Connection

```bash
# From your local machine (if remote access enabled)
psql -h YOUR_VPS_IP -U medtourism_user -d medical_tourism

# Or from VPS
psql -U medtourism_user -d medical_tourism -h localhost
```

### Test MinIO Connection

```bash
# Install MinIO client (mc)
wget https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/

# Configure MinIO client
mc alias set local http://localhost:9000 YOUR_MINIO_ACCESS_KEY YOUR_MINIO_SECRET_KEY

# List buckets
mc ls local

# Test upload
echo "test" > test.txt
mc cp test.txt local/documents/
mc ls local/documents/
```

---

## 🔄 Part 7: Migration from SQLite to PostgreSQL

### Step 1: Update Prisma Schema

Edit `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"  // Changed from "sqlite"
  url      = env("DATABASE_URL")
}
```

### Step 2: Generate Prisma Client

```bash
npx prisma generate
```

### Step 3: Run Migrations

```bash
# Create initial migration
npx prisma migrate dev --name init

# Or if deploying to production
npx prisma migrate deploy
```

### Step 4: Seed Database (Optional)

```bash
npx prisma db seed
```

---

## 📊 Part 8: Monitoring

### PostgreSQL Monitoring

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connections
sudo -u postgres psql -c "SELECT count(*) FROM pg_stat_activity;"

# Check database size
sudo -u postgres psql -c "SELECT pg_size_pretty(pg_database_size('medical_tourism'));"
```

### MinIO Monitoring

- Access MinIO Console at `http://YOUR_VPS_IP:9001`
- Check metrics in the dashboard
- Monitor disk usage: `df -h /opt/minio/data`

### System Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop -y

# Check disk usage
df -h

# Check memory
free -h

# Check system load
uptime
```

---

## 🚨 Troubleshooting

### PostgreSQL Issues

**Problem:** Can't connect to PostgreSQL
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check logs
sudo tail -f /var/log/postgresql/postgresql-*-main.log

# Restart PostgreSQL
sudo systemctl restart postgresql
```

**Problem:** Permission denied
```bash
# Check pg_hba.conf
sudo cat /etc/postgresql/*/main/pg_hba.conf

# Verify user exists
sudo -u postgres psql -c "\du"
```

### MinIO Issues

**Problem:** MinIO won't start
```bash
# Check service status
sudo systemctl status minio

# Check logs
sudo journalctl -u minio -f

# Verify permissions
sudo ls -la /opt/minio/data
```

**Problem:** Can't access MinIO Console
```bash
# Check if ports are open
sudo netstat -tlnp | grep -E '9000|9001'

# Check firewall
sudo ufw status

# Test locally
curl http://localhost:9000/minio/health/live
```

---

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [MinIO Documentation](https://min.io/docs/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)

---

## ✅ Checklist

- [ ] PostgreSQL installed and running
- [ ] Database and user created
- [ ] PostgreSQL configured for remote/local access
- [ ] Backup script created and scheduled
- [ ] MinIO installed and running
- [ ] MinIO buckets created (documents, images, avatars)
- [ ] Nginx reverse proxy configured (optional)
- [ ] SSL certificates installed (optional)
- [ ] Firewall configured
- [ ] Environment variables set
- [ ] Prisma schema updated to PostgreSQL
- [ ] Database migrations run
- [ ] Connection tested
- [ ] Monitoring set up

---

**Last Updated:** December 2024  
**Version:** 1.0

