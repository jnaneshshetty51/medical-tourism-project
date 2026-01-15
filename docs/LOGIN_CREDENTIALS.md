# Login Credentials for All Apps

**Last Updated**: January 2025

---

## 📱 Mobile Apps

### 1. Mobile Doctor App
**Email:** `doctor1@test.com`  
**Password:** `doctor123`

**Alternative Doctors:**
- `doctor2@test.com` / `doctor123`
- `doctor3@test.com` / `doctor123`
- `doctor4@test.com` / `doctor123`
- `doctor5@test.com` / `doctor123`

---

### 2. Mobile Hospital App
**Email:** `hospital1@test.com`  
**Password:** `hospital123`

**Alternative Hospitals:**
- `hospital2@test.com` / `hospital123`
- `hospital3@test.com` / `hospital123`

---

### 3. Mobile Patient App
**Email:** `patient1@test.com`  
**Password:** `patient123`

**Alternative Patients:**
- `patient2@test.com` / `patient123`
- `patient3@test.com` / `patient123`
- `patient4@test.com` / `patient123`
- `patient5@test.com` / `patient123`

---

## 💻 Web Dashboards

### 4. Admin Dashboard
**Email:** `admin@astraveda.com`  
**Password:** `admin123`

**Alternative:**
- `staff@astraveda.com` / `staff123`

---

### 5. Doctor Dashboard (Web)
**Email:** `doctor1@test.com`  
**Password:** `doctor123`

**Alternative Doctors:**
- `doctor2@test.com` / `doctor123`
- `doctor3@test.com` / `doctor123`
- `doctor4@test.com` / `doctor123`
- `doctor5@test.com` / `doctor123`

---

### 6. Hospital Dashboard (Web)
**Email:** `hospital1@test.com`  
**Password:** `hospital123`

**Alternative Hospitals:**
- `hospital2@test.com` / `hospital123`
- `hospital3@test.com` / `hospital123`

---

### 7. Patient Dashboard (Web)
**Email:** `patient1@test.com`  
**Password:** `patient123`

**Alternative Patients:**
- `patient2@test.com` / `patient123`
- `patient3@test.com` / `patient123`
- `patient4@test.com` / `patient123`
- `patient5@test.com` / `patient123`

---

## 📋 Quick Reference Table

| App | Email | Password | Role |
|-----|-------|----------|------|
| **Mobile Doctor App** | `doctor1@test.com` | `doctor123` | DOCTOR |
| **Mobile Hospital App** | `hospital1@test.com` | `hospital123` | HOSPITAL |
| **Mobile Patient App** | `patient1@test.com` | `patient123` | PATIENT |
| **Admin Dashboard** | `admin@astraveda.com` | `admin123` | SUPER_ADMIN |
| **Doctor Dashboard** | `doctor1@test.com` | `doctor123` | DOCTOR |
| **Hospital Dashboard** | `hospital1@test.com` | `hospital123` | HOSPITAL |
| **Patient Dashboard** | `patient1@test.com` | `patient123` | PATIENT |

---

## 🔧 Creating Test Users

If users don't exist, run:

```bash
# Create all test users
npx tsx scripts/create-test-users-comprehensive.ts

# Create doctor users only
npx tsx scripts/create-doctor-test-users.ts

# Create basic test users
npx tsx scripts/create-test-users.ts
```

---

## 📝 Notes

- All test users are **auto-verified** (emailVerified set)
- All passwords are hashed using bcrypt
- Users are created with appropriate roles and relationships
- Doctor users are linked to hospitals
- Patient users have complete profiles

---

## 🚀 Quick Start

1. **Start Backend API:**
   ```bash
   cd backend/api
   npm run dev
   ```

2. **Start Mobile App:**
   ```bash
   cd apps/mobile-doctor-app  # or mobile-hospital-app, mobile-patient-app
   npm start
   ```

3. **Start Web Dashboard:**
   ```bash
   npm run dev
   # Navigate to appropriate dashboard route
   ```

4. **Login** using the credentials above

---

**Need Help?** Check the individual app quick start guides in the `docs/` folder.
