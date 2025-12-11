# Quick Start: VPS Setup Guide
## PostgreSQL + MinIO on Hostinger VPS

---

## 🚀 Quick Setup (5 Minutes)

### 1. Connect to Your VPS

```bash
ssh root@your-vps-ip
```

### 2. Run Setup Scripts

```bash
# Clone or upload your project
cd /var/www  # or your preferred directory

# Run PostgreSQL setup
sudo bash scripts/setup-postgresql.sh

# Run MinIO setup
sudo bash scripts/setup-minio.sh
```

### 3. Update Prisma Schema

```bash
# On your local machine or VPS
bash scripts/update-prisma-postgres.sh
```

### 4. Configure Environment Variables

Create `.env.production` on your VPS:

```bash
# Database
DATABASE_URL="postgresql://medtourism_user:YOUR_PASSWORD@localhost:5432/medical_tourism?schema=public"

# MinIO
MINIO_ENDPOINT="localhost"
MINIO_PORT="9000"
MINIO_USE_SSL="false"
MINIO_ACCESS_KEY="your-access-key"
MINIO_SECRET_KEY="your-secret-key"
MINIO_BUCKET_DOCUMENTS="documents"
MINIO_BUCKET_IMAGES="images"
MINIO_BUCKET_AVATARS="avatars"
```

### 5. Run Migrations

```bash
npx prisma generate
npx prisma migrate deploy
```

---

## 📋 Connection Details

### PostgreSQL
- **Host:** localhost
- **Port:** 5432
- **Database:** medical_tourism
- **User:** medtourism_user
- **Connection String:** `postgresql://medtourism_user:PASSWORD@localhost:5432/medical_tourism?schema=public`

### MinIO
- **API Endpoint:** `http://YOUR_VPS_IP:9000`
- **Console:** `http://YOUR_VPS_IP:9001`
- **Access Key:** (from setup script)
- **Secret Key:** (from setup script)

---

## ✅ Verification

### Test PostgreSQL
```bash
psql -U medtourism_user -d medical_tourism -h localhost
```

### Test MinIO
```bash
mc ls local
```

### Check Services
```bash
sudo systemctl status postgresql
sudo systemctl status minio
```

---

## 🔧 Common Commands

### PostgreSQL
```bash
# Start/Stop/Restart
sudo systemctl start postgresql
sudo systemctl stop postgresql
sudo systemctl restart postgresql

# Check status
sudo systemctl status postgresql

# View logs
sudo tail -f /var/log/postgresql/postgresql-*-main.log

# Backup
sudo -u postgres pg_dump medical_tourism > backup.sql

# Restore
sudo -u postgres psql medical_tourism < backup.sql
```

### MinIO
```bash
# Start/Stop/Restart
sudo systemctl start minio
sudo systemctl stop minio
sudo systemctl restart minio

# Check status
sudo systemctl status minio

# View logs
sudo journalctl -u minio -f

# List buckets
mc ls local

# Upload file
mc cp file.txt local/documents/

# Download file
mc cp local/documents/file.txt ./
```

---

## 🆘 Troubleshooting

### PostgreSQL won't start
```bash
sudo systemctl status postgresql
sudo journalctl -u postgresql -n 50
```

### MinIO won't start
```bash
sudo systemctl status minio
sudo journalctl -u minio -n 50
sudo ls -la /opt/minio/data
```

### Can't connect to database
```bash
# Check if PostgreSQL is listening
sudo netstat -tlnp | grep 5432

# Check pg_hba.conf
sudo cat /etc/postgresql/*/main/pg_hba.conf
```

### Can't access MinIO
```bash
# Check if MinIO is listening
sudo netstat -tlnp | grep -E '9000|9001'

# Check firewall
sudo ufw status
```

---

## 📚 Full Documentation

See `HOSTINGER_VPS_SETUP.md` for detailed setup instructions.

---

**Last Updated:** December 2024

