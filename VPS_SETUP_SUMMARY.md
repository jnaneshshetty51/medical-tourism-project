# VPS Setup Summary
## PostgreSQL + MinIO Configuration Complete

---

## 📁 Files Created

### Documentation
1. **`HOSTINGER_VPS_SETUP.md`** - Complete detailed setup guide
2. **`QUICK_START_VPS.md`** - Quick reference guide
3. **`VPS_SETUP_SUMMARY.md`** - This file

### Setup Scripts
1. **`scripts/setup-postgresql.sh`** - Automated PostgreSQL installation
2. **`scripts/setup-minio.sh`** - Automated MinIO installation
3. **`scripts/update-prisma-postgres.sh`** - Update Prisma schema to PostgreSQL
4. **`scripts/test-connections.sh`** - Test database and storage connections

### Configuration Files
1. **`.env.production.example`** - Production environment variables template
2. **`prisma/schema.prisma`** - Updated to use PostgreSQL

### Code Updates
1. **`src/lib/storage.ts`** - Updated URL generation for SSL support

---

## 🚀 Quick Start

### On Your VPS:

```bash
# 1. Connect to VPS
ssh root@your-vps-ip

# 2. Upload project files
cd /var/www
# Upload your project here

# 3. Run PostgreSQL setup
sudo bash scripts/setup-postgresql.sh

# 4. Run MinIO setup
sudo bash scripts/setup-minio.sh

# 5. Configure environment
cp .env.production.example .env.production
nano .env.production  # Update with your credentials

# 6. Update Prisma and migrate
bash scripts/update-prisma-postgres.sh
npx prisma generate
npx prisma migrate deploy

# 7. Test connections
bash scripts/test-connections.sh
```

---

## 📋 What's Configured

### ✅ PostgreSQL
- Database: `medical_tourism`
- User: `medtourism_user`
- Automatic daily backups at 2 AM
- Backups kept for 7 days
- Optimized configuration

### ✅ MinIO
- Three buckets: `documents`, `images`, `avatars`
- Systemd service (auto-start on boot)
- Firewall rules configured
- MinIO client installed

### ✅ Prisma
- Schema updated to PostgreSQL
- Ready for migrations

---

## 🔐 Security Checklist

- [ ] Changed default PostgreSQL password
- [ ] Changed default MinIO credentials
- [ ] Configured firewall (UFW)
- [ ] Set up SSL certificates (optional)
- [ ] Configured Nginx reverse proxy (optional)
- [ ] Set up fail2ban
- [ ] Regular system updates scheduled

---

## 📊 Monitoring

### Check Services
```bash
sudo systemctl status postgresql
sudo systemctl status minio
```

### View Logs
```bash
# PostgreSQL
sudo tail -f /var/log/postgresql/postgresql-*-main.log

# MinIO
sudo journalctl -u minIO -f
```

### Check Disk Usage
```bash
df -h
du -sh /opt/minio/data
sudo -u postgres psql -c "SELECT pg_size_pretty(pg_database_size('medical_tourism'));"
```

---

## 🔄 Backup & Restore

### PostgreSQL Backup
```bash
# Manual backup
sudo -u postgres pg_dump medical_tourism > backup_$(date +%Y%m%d).sql

# Restore
sudo -u postgres psql medical_tourism < backup_20241201.sql

# Automated backups run daily at 2 AM
# Location: /var/backups/postgresql/
```

### MinIO Backup
```bash
# Backup all buckets
mc mirror local/documents /backup/documents
mc mirror local/images /backup/images
mc mirror local/avatars /backup/avatars
```

---

## 🌐 Access URLs

### MinIO Console
- Local: `http://localhost:9001`
- Remote: `http://YOUR_VPS_IP:9001`

### MinIO API
- Local: `http://localhost:9000`
- Remote: `http://YOUR_VPS_IP:9000`

### With Nginx (if configured)
- API: `https://storage.yourdomain.com`
- Console: `https://minio-console.yourdomain.com`

---

## 🆘 Troubleshooting

### Common Issues

1. **PostgreSQL connection refused**
   - Check if service is running: `sudo systemctl status postgresql`
   - Check pg_hba.conf configuration
   - Verify firewall rules

2. **MinIO won't start**
   - Check permissions: `sudo ls -la /opt/minio/data`
   - Check logs: `sudo journalctl -u minio -f`
   - Verify credentials in service file

3. **Can't access MinIO from application**
   - Verify environment variables
   - Check firewall: `sudo ufw status`
   - Test connection: `mc ls local`

4. **Prisma migration fails**
   - Verify DATABASE_URL in .env
   - Check database exists: `psql -U medtourism_user -d medical_tourism -c "\l"`
   - Ensure user has permissions

---

## 📚 Next Steps

1. **Set up Nginx reverse proxy** (recommended)
   - See `HOSTINGER_VPS_SETUP.md` Part 3

2. **Configure SSL certificates**
   - Use Let's Encrypt with Certbot

3. **Set up monitoring**
   - Install monitoring tools (htop, iotop)
   - Set up log rotation

4. **Configure backups**
   - Set up off-site backups
   - Test restore procedures

5. **Deploy your application**
   - Build and deploy Next.js app
   - Configure PM2 or systemd service
   - Set up domain and DNS

---

## 📞 Support

For detailed instructions, see:
- **Full Guide:** `HOSTINGER_VPS_SETUP.md`
- **Quick Reference:** `QUICK_START_VPS.md`

---

**Status:** ✅ Ready for Deployment  
**Last Updated:** December 2024

