# Mobile Apps - Bottom Navbar Summary

**Last Updated:** January 2025

---

## Overview

This document summarizes the bottom navbar configuration for all three mobile apps in the medical tourism project.

---

## 🏥 Hospital App

### Visible Tabs (5 tabs)
1. **Dashboard** - Home icon
2. **Cases** - Folder icon
3. **Schedule** - Calendar icon (combines Availability, Bookings, Appointments)
4. **Team** - People icon (combines Doctors, Surgeons, Staff)
5. **More** - Ellipsis icon (combines Profile, Settings, Notifications, Analytics)

### Hidden but Accessible
- Quotes (accessible from Cases)
- Doctors (accessible from Team)
- Surgeons (accessible from Team)
- Availability, Bookings, Appointments (accessible from Schedule)
- Analytics, Notifications, Settings, Profile (accessible from More)
- All dynamic routes (cases/[id], quotes/[id], etc.)

---

## 👨‍⚕️ Doctor App

### Visible Tabs (7 tabs)
1. **Dashboard** - Home icon
2. **Cases** - Folder icon
3. **Appointments** - Calendar icon
4. **Messages** - Chat bubbles icon
5. **Notifications** - Notifications icon
6. **Settings** - Settings icon
7. **Profile** - Person icon

### Hidden but Accessible
- `cases/[id]` - Case details
- `messages/[caseId]` - Chat screen
- `consultations/[id]/pre-call` - Pre-call test
- `consultations/[id]/video` - Video consultation

---

## 👤 Patient App

### Visible Tabs (6 tabs)
1. **Dashboard** - Home icon
2. **Cases** - Folder icon
3. **Quotes** - Document-text icon
4. **Payments** - Cash icon
5. **Messages** - Chat bubbles icon
6. **Profile** - Person icon

### Hidden but Accessible
- Travel
- Appointments
- Notifications
- Settings
- Journey
- Feedback
- Help
- Analytics
- Surveys
- Documents Requests
- All dynamic routes (cases/[id], quotes/[id], payments/[id], etc.)

---

## Notes

### Hospital App
- Reduced from 13 tabs to 5 tabs for better UX
- Uses hub screens (Schedule, Team, More) to organize related features
- All functionality remains accessible through navigation

### Doctor App
- 7 tabs provide good balance for doctor workflow
- Dynamic routes properly hidden

### Patient App
- 6 tabs provide good balance for patient workflow
- Additional features accessible through main tabs or hidden routes

---

**Configuration Files:**
- Hospital: `apps/mobile-hospital-app/src/app/(tabs)/_layout.tsx`
- Doctor: `apps/mobile-doctor-app/src/app/(tabs)/_layout.tsx`
- Patient: `apps/mobile-patient-app/src/app/(tabs)/_layout.tsx`
