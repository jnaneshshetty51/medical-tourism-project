# ⚡ Quick Start - Deploy AstraVeda to Hostinger VPS

**Domain:** astraveda.in  
**Time Required:** 1-2 hours  

---

## 🎯 PREREQUISITES

Before starting, make sure you have:
- ✅ Hostinger VPS access (SSH credentials)
- ✅ Domain astraveda.in pointing to your VPS IP
- ✅ Razorpay API keys (for payments)
- ✅ Email SMTP credentials (for notifications)
- ✅ This project code

---

## 🚀 DEPLOYMENT IN 10 STEPS

### **STEP 1: Connect to VPS** (2 minutes)

```bash
ssh root@your-vps-ip-address
```

---

### **STEP 2: Install Node.js & Tools** (5 minutes)

```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx postgresql build-essential

# Install PM2
sudo npm install -g pm2

# Verify
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

---

### **STEP 3: Setup PostgreSQL Database** (3 minutes)

```bash
# Create database
sudo -u postgres psql << 'EOF'
CREATE DATABASE astraveda_db;
CREATE USER astraveda_user WITH ENCRYPTED PASSWORD 'YourSecurePassword123!';
GRANT ALL PRIVILEGES ON DATABASE astraveda_db TO astraveda_user;
ALTER DATABASE astraveda_db OWNER TO astraveda_user;
\q
EOF
```

---

### **STEP 4: Upload Your Code** (5 minutes)

**Option A: From Local Machine (Recommended)**
```bash
# From your Mac terminal (NEW terminal window)
cd /Users/jnaneshshetty/Desktop/medical-tourism-project

# Create tar archive
tar -czf astraveda.tar.gz --exclude=node_modules --exclude=.next --exclude=.git .

# Upload to VPS
scp astraveda.tar.gz root@your-vps-ip:/var/www/

# Back on VPS, extract
ssh root@your-vps-ip
cd /var/www
mkdir -p astraveda
tar -xzf astraveda.tar.gz -C astraveda
cd astraveda
```

**Option B: Use Git (if you have a repository)**
```bash
cd /var/www
git clone https://github.com/yourusername/medical-tourism-project.git astraveda
cd astraveda
```

---

### **STEP 5: Configure Environment** (5 minutes)

```bash
cd /var/www/astraveda

# Copy example file
cp .env.production.example .env.production

# Edit with your values
nano .env.production
```

**Update these critical values:**
```env
DATABASE_URL="postgresql://astraveda_user:YourSecurePassword123!@localhost:5432/astraveda_db"
NEXTAUTH_URL=https://astraveda.in
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_your_key
RAZORPAY_KEY_SECRET=your_secret
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

Press `Ctrl+O` to save, `Ctrl+X` to exit

---

### **STEP 6: Update Prisma for PostgreSQL** (2 minutes)

```bash
# Edit Prisma schema
nano prisma/schema.prisma

# Change provider from "sqlite" to "postgresql"
# Before:
#   provider = "sqlite"
# After:
#   provider = "postgresql"
```

---

### **STEP 7: Build Application** (10 minutes)

```bash
cd /var/www/astraveda

# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Build Next.js
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

---

### **STEP 8: Start with PM2** (2 minutes)

```bash
cd /var/www/astraveda

# Start application
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Run the command it outputs

# Check status
pm2 status
pm2 logs astraveda --lines 50
```

---

### **STEP 9: Configure Nginx** (5 minutes)

```bash
# Copy nginx config
sudo cp nginx-astraveda.conf /etc/nginx/sites-available/astraveda.in

# Enable site
sudo ln -s /etc/nginx/sites-available/astraveda.in /etc/nginx/sites-enabled/

# Remove default site
sudo rm -f /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

### **STEP 10: Setup SSL** (5 minutes)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d astraveda.in -d www.astraveda.in

# Follow prompts:
# 1. Enter your email
# 2. Agree to terms (Y)
# 3. Share email (optional)
# 4. Redirect HTTP to HTTPS (option 2)
```

---

## ✅ VERIFY DEPLOYMENT

### **Check Application:**
```bash
# Check PM2
pm2 status

# Check Nginx
sudo systemctl status nginx

# Check logs
pm2 logs astraveda --lines 50

# Test locally
curl http://localhost:3000

# Test SSL
curl -I https://astraveda.in
```

### **Open in Browser:**
1. Go to https://astraveda.in
2. Verify homepage loads
3. Test login/signup
4. Check all pages work
5. Test payment flow
6. Verify email notifications

---

## 🔄 FUTURE UPDATES

### **To Deploy Updates:**

```bash
# SSH into VPS
ssh root@your-vps-ip

# Run deployment script
cd /var/www/astraveda
./deploy-vps.sh
```

The script will:
1. Pull latest code (if using git)
2. Install new dependencies
3. Run migrations
4. Build application
5. Restart with PM2

---

## 🚨 TROUBLESHOOTING

### **Issue: Build fails due to memory**
```bash
# Increase Node memory
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### **Issue: Port 3000 already in use**
```bash
# Kill process on port 3000
sudo kill -9 $(sudo lsof -t -i:3000)

# Restart PM2
pm2 restart astraveda
```

### **Issue: Database connection error**
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Check credentials in .env.production
cat .env.production | grep DATABASE_URL

# Test connection
psql -U astraveda_user -d astraveda_db -h localhost
```

### **Issue: 502 Bad Gateway**
```bash
# Check if app is running
pm2 status

# Check logs
pm2 logs astraveda --err

# Restart
pm2 restart astraveda
sudo systemctl restart nginx
```

---

## 📊 MONITORING

### **Check Application Health:**
```bash
# PM2 dashboard
pm2 monit

# Application logs
pm2 logs astraveda

# Nginx logs
sudo tail -f /var/log/nginx/astraveda_error.log

# System resources
htop  # or: top
```

---

## 🎯 POST-DEPLOYMENT TASKS

### **1. Setup Database Backups**
```bash
# Create backup script
sudo mkdir -p /home/backups
sudo nano /home/backups/backup-astraveda.sh
```

Add:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/backups/astraveda"
mkdir -p $BACKUP_DIR
pg_dump -U astraveda_user astraveda_db > $BACKUP_DIR/backup_$DATE.sql
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
```

```bash
# Make executable
sudo chmod +x /home/backups/backup-astraveda.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /home/backups/backup-astraveda.sh
```

### **2. Setup Monitoring (Optional)**
- Install monitoring tool (e.g., Netdata, Grafana)
- Setup uptime monitoring (e.g., UptimeRobot)
- Configure error tracking (e.g., Sentry)

### **3. Configure Email Templates**
- Customize email templates in your code
- Test email notifications
- Verify SMTP settings

### **4. Test All Features**
- Patient signup/login
- Hospital registration
- Admin access
- Payment processing
- Document uploads
- Email notifications

---

## 📞 NEED HELP?

**Hostinger Support:**
- Live Chat: Available 24/7
- Knowledge Base: https://support.hostinger.com

**Technical Issues:**
- Check logs: `pm2 logs astraveda`
- Check Nginx: `sudo nginx -t`
- Check database: `sudo systemctl status postgresql`

---

## 🎊 SUCCESS!

Once deployed, your medical tourism platform will be:
- ✅ Live at https://astraveda.in
- ✅ Secured with SSL
- ✅ Running 24/7 with PM2
- ✅ Backed up daily
- ✅ Production ready

**Time to go live:** 1-2 hours  
**Estimated downtime for updates:** < 30 seconds  

---

*Ready to transform medical tourism! 🌍✨*

