# Mobile Doctor App - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Create Doctor Test Users
```bash
npx tsx scripts/create-doctor-test-users.ts
```

### 2. Install Dependencies
```bash
cd apps/mobile-doctor-app
npm install
```

### 3. Configure Environment
Create `.env` file in `apps/mobile-doctor-app/`:
```env
EXPO_PUBLIC_API_URL=http://localhost:3001
```

### 4. Start Backend (if not running)
```bash
cd backend/api
npm run dev
```

### 5. Start Mobile App
```bash
cd apps/mobile-doctor-app
npm start
```

### 6. Run on Device
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go app on physical device

---

## 🔑 Test Credentials

**Email:** `doctor1@test.com`  
**Password:** `doctor123`

**Other test doctors:**
- `doctor2@test.com` / `doctor123`
- `doctor3@test.com` / `doctor123`
- `doctor4@test.com` / `doctor123`
- `doctor5@test.com` / `doctor123`

---

## ✅ Pre-Flight Checklist

- [ ] Backend API running on port 3001
- [ ] Database has doctor test users
- [ ] Doctor users linked to hospitals
- [ ] Doctor users verified (`isVerified: true`)
- [ ] Cases assigned to doctors (for testing)
- [ ] Mobile app dependencies installed
- [ ] Environment variables configured

---

## 📱 Testing Flow

1. **Login** → Use test credentials
2. **Dashboard** → View metrics and recent cases
3. **Cases** → Browse and filter cases
4. **Case Detail** → View case, submit opinion
5. **Appointments** → View schedule
6. **Messages** → Test messaging
7. **Profile** → View/edit profile

---

## 🐛 Common Issues

**Can't connect to API:**
- Check backend is running: `curl http://localhost:3001/api/health`
- For physical device, use your computer's IP: `http://192.168.1.XXX:3001`

**Login fails:**
- Verify doctor user exists: Check database
- Verify doctor is linked to User account
- Check backend logs for errors

**Dashboard empty:**
- Doctor needs assigned cases
- Check `/api/doctor/dashboard` endpoint
- Verify doctor has `hospitalId`

---

## 📚 Full Documentation

See `docs/MOBILE_DOCTOR_APP_TESTING_GUIDE.md` for comprehensive testing guide.

---

**Ready to test!** 🎉
