# Login Credentials Reference
## Medical Tourism Platform

**⚠️ SECURITY WARNING:** Change all default passwords in production!

---

## 🔐 Application User Credentials

### Admin Users

#### SUPER_ADMIN
- **Email:** `admin@astraveda.com`
- **Password:** `admin123`
- **Role:** SUPER_ADMIN
- **Access:** Full admin panel access
- **URL:** `/admin/dashboard`

#### STAFF
- **Email:** `staff@astraveda.com`
- **Password:** `staff123`
- **Role:** STAFF
- **Access:** Staff dashboard
- **URL:** `/admin/dashboard`

### Test Users

#### PATIENT
- **Email:** `patient@test.com`
- **Password:** `patient123`
- **Role:** PATIENT
- **Access:** Patient dashboard
- **URL:** `/patient/dashboard`

#### HOSPITAL
- **Email:** `hospital@test.com`
- **Password:** `hospital123`
- **Role:** HOSPITAL
- **Access:** Hospital dashboard
- **URL:** `/hospital/dashboard`

---

## 🗄️ PostgreSQL Database Credentials

### Default Setup (from setup script)
- **Host:** `localhost`
- **Port:** `5432`
- **Database:** `medical_tourism`
- **Username:** `medtourism_user`
- **Password:** *(Set during setup script)*

### Connection String Format
```
postgresql://medtourism_user:YOUR_PASSWORD@localhost:5432/medical_tourism?schema=public
```

### PostgreSQL Superuser (postgres)
- **Username:** `postgres`
- **Password:** *(Set during PostgreSQL installation)*
- **Access:** Full database administration

---

## 📦 MinIO Storage Credentials

### Default Setup (from setup script)
- **Endpoint:** `localhost` (or your VPS IP)
- **Port:** `9000` (API), `9001` (Console)
- **Access Key:** `minioadmin` *(default, change in production!)*
- **Secret Key:** `minioadmin` *(default, change in production!)*

### MinIO Console Access
- **URL:** `http://YOUR_VPS_IP:9001`
- **Username:** *(Same as Access Key)*
- **Password:** *(Same as Secret Key)*

### Environment Variables
```env
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
```

---

## 🛠️ How to Create Users

### Create Admin Users

```bash
# Using TypeScript script
npx tsx scripts/create-admin.ts

# Or using JavaScript
node scripts/create-admin.js
```

This creates:
- `admin@astraveda.com` / `admin123` (SUPER_ADMIN)
- `staff@astraveda.com` / `staff123` (STAFF)

### Create Test Users

```bash
npx tsx scripts/create-test-users.ts
```

This creates:
- `patient@test.com` / `patient123` (PATIENT)
- `hospital@test.com` / `hospital123` (HOSPITAL)

### Reset Admin Password

```bash
npx tsx scripts/reset-admin-password.ts
```

This resets `admin@astraveda.com` password to `admin123`.

---

## 🔄 Change Default Credentials

### Change PostgreSQL Password

```bash
# Connect as postgres user
sudo -u postgres psql

# Change password
ALTER USER medtourism_user WITH PASSWORD 'new_secure_password';

# Update .env file
DATABASE_URL="postgresql://medtourism_user:new_secure_password@localhost:5432/medical_tourism?schema=public"
```

### Change MinIO Credentials

```bash
# Edit MinIO service file
sudo nano /etc/systemd/system/minio.service

# Update these lines:
Environment="MINIO_ROOT_USER=your_new_access_key"
Environment="MINIO_ROOT_PASSWORD=your_new_secret_key"

# Restart MinIO
sudo systemctl daemon-reload
sudo systemctl restart minio

# Update .env file
MINIO_ACCESS_KEY=your_new_access_key
MINIO_SECRET_KEY=your_new_secret_key
```

### Change Application User Password

```bash
# Connect to database
psql -U medtourism_user -d medical_tourism

# Update password (you'll need to hash it first)
# Or use the reset script:
npx tsx scripts/reset-admin-password.ts
```

---

## 📋 Quick Reference

### Login URLs

| User Type | Login URL | Dashboard URL |
|-----------|-----------|---------------|
| Admin | `/login` | `/admin/dashboard` |
| Staff | `/login` | `/admin/dashboard` |
| Patient | `/login` | `/patient/dashboard` |
| Hospital | `/login` | `/hospital/dashboard` |

### Default Credentials Summary

```
Application:
  Admin:     admin@astraveda.com / admin123
  Staff:     staff@astraveda.com / staff123
  Patient:   patient@test.com / patient123
  Hospital:  hospital@test.com / hospital123

PostgreSQL:
  User:      medtourism_user
  Database:  medical_tourism
  Password:  (set during setup)

MinIO:
  Access Key:    minioadmin
  Secret Key:    minioadmin
  Console:       http://localhost:9001
```

---

## 🔒 Security Best Practices

### ✅ DO:
- Change all default passwords immediately
- Use strong, unique passwords
- Enable 2FA for admin accounts
- Use environment variables for secrets
- Regularly rotate passwords
- Use SSL/TLS in production
- Restrict database access to localhost only
- Use firewall rules to protect services

### ❌ DON'T:
- Use default passwords in production
- Commit credentials to version control
- Share credentials via insecure channels
- Use weak passwords
- Expose database ports publicly
- Store credentials in code

---

## 🧪 Testing Credentials

### Test Database Connection

```bash
psql -U medtourism_user -d medical_tourism -h localhost
```

### Test MinIO Connection

```bash
mc alias set local http://localhost:9000 minioadmin minioadmin
mc ls local
```

### Test Application Login

1. Go to `/login`
2. Enter credentials from above
3. Verify redirect to correct dashboard

---

## 📝 Environment Variables Template

Create `.env` file with:

```env
# Database
DATABASE_URL="postgresql://medtourism_user:YOUR_PASSWORD@localhost:5432/medical_tourism?schema=public"

# MinIO
MINIO_ENDPOINT="localhost"
MINIO_PORT="9000"
MINIO_USE_SSL="false"
MINIO_ACCESS_KEY="your_access_key"
MINIO_SECRET_KEY="your_secret_key"
MINIO_BUCKET_DOCUMENTS="documents"
MINIO_BUCKET_IMAGES="images"
MINIO_BUCKET_AVATARS="avatars"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

---

## 🆘 Troubleshooting

### Can't Login to Application

1. **Check if user exists:**
   ```bash
   psql -U medtourism_user -d medical_tourism -c "SELECT email, role FROM \"User\" WHERE email='admin@astraveda.com';"
   ```

2. **Create admin user:**
   ```bash
   npx tsx scripts/create-admin.ts
   ```

3. **Reset password:**
   ```bash
   npx tsx scripts/reset-admin-password.ts
   ```

### Can't Connect to Database

1. **Check if PostgreSQL is running:**
   ```bash
   sudo systemctl status postgresql
   ```

2. **Verify credentials:**
   ```bash
   psql -U medtourism_user -d medical_tourism -h localhost
   ```

3. **Check connection string in .env**

### Can't Access MinIO

1. **Check if MinIO is running:**
   ```bash
   sudo systemctl status minio
   ```

2. **Verify credentials:**
   ```bash
   mc alias set test http://localhost:9000 minioadmin minioadmin
   mc ls test
   ```

3. **Check environment variables**

---

## 📞 Support

For issues with credentials:
1. Check service status
2. Verify environment variables
3. Review logs
4. Run test scripts

---

**Last Updated:** December 2024  
**⚠️ Remember:** Change all default passwords before production deployment!


