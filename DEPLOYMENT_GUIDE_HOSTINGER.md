# 🚀 Deployment Guide - AstraVeda.in on Hostinger VPS

**Domain:** astraveda.in  
**Hosting:** Hostinger VPS  
**Framework:** Next.js 14  
**Database:** SQLite (will migrate to PostgreSQL for production)  

---

## 📋 PRE-DEPLOYMENT CHECKLIST

### 1. **VPS Requirements**
- [ ] Ubuntu 20.04 or 22.04
- [ ] Minimum 2GB RAM (4GB recommended)
- [ ] 20GB+ storage
- [ ] Root/sudo access
- [ ] SSH access configured

### 2. **Domain Setup**
- [ ] Domain points to VPS IP address
- [ ] DNS A record configured
- [ ] www subdomain configured (optional)

### 3. **Local Preparation**
- [ ] Code committed to Git repository
- [ ] Environment variables documented
- [ ] Database migrations ready
- [ ] Build tested locally

---

## 🔧 STEP-BY-STEP DEPLOYMENT

### **STEP 1: Connect to Your VPS**

```bash
# SSH into your Hostinger VPS
ssh root@your-vps-ip

# Or if you have a username
ssh username@your-vps-ip
```

---

### **STEP 2: Initial VPS Setup**

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git build-essential

# Install Node.js 20 (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Nginx (Web Server)
sudo apt install -y nginx

# Start and enable Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

---

### **STEP 3: Install PostgreSQL (Production Database)**

```bash
# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql << EOF
CREATE DATABASE astraveda_db;
CREATE USER astraveda_user WITH ENCRYPTED PASSWORD 'YOUR_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE astraveda_db TO astraveda_user;
ALTER DATABASE astraveda_db OWNER TO astraveda_user;
\q
EOF

# Verify connection
sudo -u postgres psql -d astraveda_db -c "\l"
```

---

### **STEP 4: Clone Your Repository**

```bash
# Create app directory
sudo mkdir -p /var/www
cd /var/www

# Clone your repository (replace with your repo URL)
sudo git clone https://github.com/yourusername/medical-tourism-project.git astraveda
cd astraveda

# Or if you don't have a repo yet, upload via SCP
# From your local machine:
# scp -r /Users/jnaneshshetty/Desktop/medical-tourism-project root@your-vps-ip:/var/www/astraveda
```

---

### **STEP 5: Setup Environment Variables**

```bash
# Create production .env file
sudo nano /var/www/astraveda/.env.production

# Add the following (replace with your values):
```

```env
# Database
DATABASE_URL="postgresql://astraveda_user:YOUR_STRONG_PASSWORD@localhost:5432/astraveda_db"

# NextAuth
NEXTAUTH_URL=https://astraveda.in
NEXTAUTH_SECRET=YOUR_SUPER_SECRET_KEY_HERE_GENERATE_WITH_OPENSSL

# Razorpay (Payment Gateway)
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=noreply@astraveda.in

# Twilio (SMS - Optional)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number

# AWS S3 (File Storage - Optional)
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=ap-south-1
AWS_S3_BUCKET=astraveda-files

# Application
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://astraveda.in
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

---

### **STEP 6: Update Prisma Schema for PostgreSQL**

```bash
cd /var/www/astraveda

# Edit prisma/schema.prisma
sudo nano prisma/schema.prisma
```

Change the datasource from:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

To:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

---

### **STEP 7: Install Dependencies & Build**

```bash
cd /var/www/astraveda

# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Seed database (if you have seed data)
npx prisma db seed

# Build Next.js application
npm run build

# Test the build
npm start  # Should start on port 3000
# Press Ctrl+C to stop after verifying it works
```

---

### **STEP 8: Setup PM2 Process Manager**

```bash
cd /var/www/astraveda

# Create PM2 ecosystem file
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'astraveda',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/astraveda',
    instances: 2,
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/astraveda/error.log',
    out_file: '/var/log/astraveda/out.log',
    log_file: '/var/log/astraveda/combined.log',
    time: true
  }]
}
EOF

# Create log directory
sudo mkdir -p /var/log/astraveda
sudo chown -R $USER:$USER /var/log/astraveda

# Start application with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the command it gives you

# Check status
pm2 status
pm2 logs astraveda --lines 50
```

---

### **STEP 9: Configure Nginx Reverse Proxy**

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/astraveda.in
```

Add this configuration:

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name astraveda.in www.astraveda.in;
    
    # For Let's Encrypt verification
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS Configuration
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name astraveda.in www.astraveda.in;
    
    # SSL Configuration (will be added by Certbot)
    # ssl_certificate /etc/letsencrypt/live/astraveda.in/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/astraveda.in/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    
    # Proxy to Next.js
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
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
    
    # Static files
    location /_next/static {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 60m;
        add_header Cache-Control "public, immutable";
    }
    
    # Images optimization
    location ~* \.(jpg|jpeg|png|gif|ico|svg|webp)$ {
        proxy_pass http://localhost:3000;
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss application/rss+xml font/truetype font/opentype application/vnd.ms-fontobject image/svg+xml;
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/astraveda.in /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

### **STEP 10: Setup SSL with Let's Encrypt**

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d astraveda.in -d www.astraveda.in

# Follow the prompts:
# - Enter email address
# - Agree to terms
# - Choose to redirect HTTP to HTTPS (option 2)

# Verify auto-renewal
sudo certbot renew --dry-run

# Setup auto-renewal cron
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

### **STEP 11: Configure Firewall**

```bash
# Install UFW if not present
sudo apt install -y ufw

# Configure firewall rules
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

---

### **STEP 12: Final Verification**

```bash
# Check PM2 status
pm2 status

# Check Nginx status
sudo systemctl status nginx

# Check application logs
pm2 logs astraveda --lines 100

# Test the website
curl -I https://astraveda.in
```

---

## 🌐 DNS CONFIGURATION (Hostinger Control Panel)

### **A Records to Add:**

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | @ | YOUR_VPS_IP | 14400 |
| A | www | YOUR_VPS_IP | 14400 |

### **Optional CNAME Records:**

| Type | Name | Value | TTL |
|------|------|-------|-----|
| CNAME | admin | astraveda.in | 14400 |
| CNAME | api | astraveda.in | 14400 |

**Wait 15-30 minutes for DNS propagation**

---

## 🔄 DEPLOYMENT SCRIPT

Create a deployment script for easy updates:

```bash
# Create deploy script
sudo nano /var/www/astraveda/deploy.sh
```

```bash
#!/bin/bash
# AstraVeda Deployment Script

echo "🚀 Starting deployment..."

# Navigate to app directory
cd /var/www/astraveda

# Pull latest code
echo "📥 Pulling latest code..."
git pull origin main

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma Client
echo "🔧 Generating Prisma Client..."
npx prisma generate

# Run migrations
echo "🗄️  Running database migrations..."
npx prisma migrate deploy

# Build application
echo "🏗️  Building application..."
npm run build

# Restart PM2
echo "🔄 Restarting application..."
pm2 restart astraveda

# Show status
echo "✅ Deployment complete!"
pm2 status
pm2 logs astraveda --lines 20
```

```bash
# Make executable
sudo chmod +x /var/www/astraveda/deploy.sh

# Run deployment
./deploy.sh
```

---

## 📊 MONITORING & MAINTENANCE

### **Check Application Status:**
```bash
# PM2 status
pm2 status

# View logs
pm2 logs astraveda

# Monitor resources
pm2 monit
```

### **Nginx Logs:**
```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

### **Database Backup:**
```bash
# Create backup script
sudo nano /home/backups/backup-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/home/backups/astraveda"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Backup PostgreSQL
pg_dump -U astraveda_user astraveda_db > $BACKUP_DIR/db_backup_$DATE.sql

# Keep only last 7 days
find $BACKUP_DIR -name "db_backup_*.sql" -mtime +7 -delete

echo "Backup completed: $BACKUP_DIR/db_backup_$DATE.sql"
```

```bash
# Make executable
sudo chmod +x /home/backups/backup-db.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add this line:
0 2 * * * /home/backups/backup-db.sh
```

---

## 🔒 SECURITY BEST PRACTICES

### **1. Secure SSH**
```bash
# Disable root login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
# Set: PasswordAuthentication no  # (if using SSH keys)

sudo systemctl restart sshd
```

### **2. Setup Fail2Ban**
```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### **3. Keep System Updated**
```bash
# Setup unattended upgrades
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

---

## 🚨 TROUBLESHOOTING

### **Application Won't Start:**
```bash
# Check logs
pm2 logs astraveda --err

# Check port
sudo lsof -i :3000

# Restart
pm2 restart astraveda
```

### **502 Bad Gateway:**
```bash
# Check if app is running
pm2 status

# Check Nginx config
sudo nginx -t

# Restart services
pm2 restart astraveda
sudo systemctl restart nginx
```

### **Database Connection Issues:**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test connection
psql -U astraveda_user -d astraveda_db -h localhost
```

### **SSL Issues:**
```bash
# Renew certificate manually
sudo certbot renew --force-renewal

# Check certificate status
sudo certbot certificates
```

---

## 📈 PERFORMANCE OPTIMIZATION

### **1. Enable Nginx Caching**
```bash
sudo nano /etc/nginx/nginx.conf

# Add in http block:
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m max_size=1g inactive=60m use_temp_path=off;
```

### **2. Setup Redis (Optional - for caching)**
```bash
sudo apt install -y redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

### **3. Increase Node Memory**
Edit ecosystem.config.js:
```javascript
env: {
  NODE_ENV: 'production',
  PORT: 3000,
  NODE_OPTIONS: '--max-old-space-size=2048'
}
```

---

## 🔄 CONTINUOUS DEPLOYMENT (Optional)

### **Setup GitHub Webhook:**

1. Create webhook script:
```bash
sudo nano /var/www/astraveda/webhook.js
```

```javascript
const http = require('http');
const { exec } = require('child_process');

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/deploy') {
    exec('/var/www/astraveda/deploy.sh', (error, stdout, stderr) => {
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
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
}).listen(9000);

console.log('Webhook server listening on port 9000');
```

2. Start webhook server:
```bash
pm2 start webhook.js
pm2 save
```

3. Add to GitHub repository:
   - Go to Settings → Webhooks
   - Add webhook URL: `http://your-vps-ip:9000/deploy`
   - Content type: `application/json`
   - Events: Push events

---

## ✅ POST-DEPLOYMENT CHECKLIST

### **Verify Everything:**
- [ ] Website loads at https://astraveda.in
- [ ] SSL certificate is active (green padlock)
- [ ] All pages load correctly
- [ ] Login/signup works
- [ ] Database queries work
- [ ] File uploads work
- [ ] Payment gateway works
- [ ] Email notifications sent
- [ ] All API endpoints respond
- [ ] Mobile responsive
- [ ] No console errors

### **Test User Flows:**
- [ ] Patient signup and login
- [ ] Get treatment plan form
- [ ] Case creation
- [ ] Quote viewing
- [ ] Payment processing
- [ ] Document upload
- [ ] Messaging
- [ ] Appointment booking
- [ ] Survey submission
- [ ] Profile update

---

## 📞 SUPPORT & RESOURCES

### **Useful Commands:**

```bash
# Restart everything
pm2 restart all
sudo systemctl restart nginx

# View logs
pm2 logs astraveda
sudo tail -f /var/log/nginx/error.log

# Check disk space
df -h

# Check memory
free -h

# Check processes
top
```

### **Important Files:**
- **App:** `/var/www/astraveda`
- **Nginx Config:** `/etc/nginx/sites-available/astraveda.in`
- **Environment:** `/var/www/astraveda/.env.production`
- **Logs:** `/var/log/astraveda/`
- **PM2 Config:** `/var/www/astraveda/ecosystem.config.js`

---

## 🎯 QUICK START SUMMARY

```bash
# 1. Connect to VPS
ssh root@your-vps-ip

# 2. Install everything
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx postgresql
sudo npm install -g pm2

# 3. Setup database
sudo -u postgres psql -c "CREATE DATABASE astraveda_db;"
sudo -u postgres psql -c "CREATE USER astraveda_user WITH PASSWORD 'password';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE astraveda_db TO astraveda_user;"

# 4. Clone and setup
cd /var/www
git clone your-repo astraveda
cd astraveda
npm install
npx prisma migrate deploy
npm run build

# 5. Start with PM2
pm2 start npm --name astraveda -- start
pm2 save
pm2 startup

# 6. Configure Nginx
# (Create config file as shown above)
sudo ln -s /etc/nginx/sites-available/astraveda.in /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# 7. Setup SSL
sudo certbot --nginx -d astraveda.in -d www.astraveda.in

# 8. Done! 🎉
```

---

## 🎊 CONCLUSION

Following this guide, your AstraVeda medical tourism platform will be:
- ✅ Live on astraveda.in
- ✅ Secured with HTTPS
- ✅ Running with high availability (PM2 cluster)
- ✅ Backed up regularly
- ✅ Monitored and logged
- ✅ Production-ready

**Estimated Time:** 1-2 hours for complete setup

---

**Need Help?**
- Hostinger Support: https://www.hostinger.com/support
- Next.js Docs: https://nextjs.org/docs/deployment
- PM2 Docs: https://pm2.keymetrics.io/

---

*Your medical tourism platform will be live and ready to serve patients worldwide! 🌍✨*

