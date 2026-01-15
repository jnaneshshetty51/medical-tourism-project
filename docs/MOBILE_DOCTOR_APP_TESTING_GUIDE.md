# Mobile Doctor App - Testing Guide

**Version:** 1.0  
**Last Updated:** January 2025  
**Status:** Ready for Testing

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Setup Instructions](#setup-instructions)
3. [Test Credentials](#test-credentials)
4. [Testing Flow](#testing-flow)
5. [Feature Testing Checklist](#feature-testing-checklist)
6. [Known Issues & Limitations](#known-issues--limitations)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Emulator
- Backend API server running on `http://localhost:3001`
- Database with test data

### Environment Setup
1. **Backend API** must be running:
   ```bash
   cd backend/api
   npm install
   npm run dev
   ```

2. **Database** must be set up with test users:
   ```bash
   # Create doctor test users
   npx tsx scripts/create-doctor-test-users.ts
   ```

3. **Mobile App** environment variables:
   Create a `.env` file in `apps/mobile-doctor-app/`:
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:3001
   EXPO_PUBLIC_ENV=development
   ```

---

## Setup Instructions

### 1. Install Dependencies
```bash
cd apps/mobile-doctor-app
npm install
```

### 2. Start the Development Server
```bash
npm start
# or
expo start
```

### 3. Run on Device/Emulator
- **iOS**: Press `i` in the terminal or scan QR code with Expo Go app
- **Android**: Press `a` in the terminal or scan QR code with Expo Go app
- **Web**: Press `w` in the terminal

### 4. Configure API URL
If testing on a physical device, update the API URL to your machine's IP:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3001
```

---

## Test Credentials

### Doctor Test Users

| Email | Password | Name | Hospital | Specialization |
|-------|----------|------|----------|----------------|
| `doctor1@test.com` | `doctor123` | Dr. Rajesh Kumar | Manipal Hospital | Cardiology |
| `doctor2@test.com` | `doctor123` | Dr. Priya Sharma | Apollo Hospital | Orthopedic |
| `doctor3@test.com` | `doctor123` | Dr. Amit Patel | Fortis Hospital | Oncology |
| `doctor4@test.com` | `doctor123` | Dr. Anjali Mehta | Manipal Hospital | Neurosurgery |
| `doctor5@test.com` | `doctor123` | Dr. Vikram Singh | Apollo Hospital | Plastic Surgery |

**Note:** All doctors are verified and active. Use any of these credentials to test the app.

---

## Testing Flow

### Phase 1: Authentication & Onboarding

#### 1.1 Login Screen
1. **Launch the app**
   - App should show login screen if not authenticated
   - Verify UI elements: email input, password input, login button

2. **Test Login**
   - Enter: `doctor1@test.com` / `doctor123`
   - Tap "Login"
   - Should navigate to Dashboard
   - Verify user name appears in dashboard header

3. **Test Login Validation**
   - Try empty email → Should show error
   - Try invalid email format → Should show error
   - Try empty password → Should show error
   - Try wrong credentials → Should show error message

4. **Test Biometric Login** (if available)
   - After successful login, enable biometric
   - Logout and try biometric login
   - Should authenticate and navigate to dashboard

#### 1.2 Authentication Persistence
1. **Close and reopen app**
   - Should remain logged in
   - Should navigate directly to dashboard

2. **Test Logout**
   - Go to Settings → Logout
   - Should return to login screen
   - Should clear stored credentials

---

### Phase 2: Dashboard

#### 2.1 Dashboard Overview
1. **View Dashboard**
   - Should display welcome message with doctor name
   - Should show key metrics cards:
     - Active Cases
     - Pending Opinions
     - Completed Cases
     - Patient Count
     - Today's Appointments
     - Average Rating

2. **Test Pull to Refresh**
   - Pull down on dashboard
   - Should refresh data
   - Should show loading indicator

3. **Test Offline Mode**
   - Turn off network/WiFi
   - Should show offline banner
   - Should display cached data
   - Turn network back on → Should sync

#### 2.2 Dashboard Metrics
1. **Verify Metrics Accuracy**
   - Check if numbers match actual data
   - Tap on "Active Cases" card → Should navigate to Cases screen
   - Tap on "Pending Opinions" card → Should navigate to Cases screen

2. **Test Quick Actions**
   - Tap "All Cases" → Should navigate to Cases screen
   - Tap "Appointments" → Should navigate to Appointments screen
   - Tap "Notifications" → Should navigate to Notifications screen
   - Tap "Profile" → Should navigate to Profile screen

#### 2.3 Recent Cases & Appointments
1. **View Recent Cases**
   - Should show last 5 cases
   - Each case should show:
     - Treatment type
     - Reference number
     - Patient name
     - Status badge
     - Assignment date

2. **Tap on Case**
   - Should navigate to Case Detail screen
   - Should show full case information

3. **View Today's Appointments**
   - Should show appointments for today
   - Each appointment should show:
     - Time
     - Patient name
     - Appointment type

---

### Phase 3: Cases Management

#### 3.1 Cases List Screen
1. **View All Cases**
   - Navigate to Cases tab
   - Should show list of all assigned cases
   - Each case card should display:
     - Treatment type
     - Reference number
     - Patient name and country
     - Status badge (color-coded)
     - Assignment date

2. **Test Search**
   - Enter search query (e.g., patient name)
   - Should filter cases in real-time
   - Clear search → Should show all cases

3. **Test Status Filter**
   - Tap status filter dropdown
   - Select "PENDING" → Should show only pending cases
   - Select "IN_PROGRESS" → Should show only in-progress cases
   - Select "All" → Should show all cases

4. **Test Pull to Refresh**
   - Pull down to refresh
   - Should reload cases from API

5. **Test Case Selection**
   - Tap on any case card
   - Should navigate to Case Detail screen

#### 3.2 Case Detail Screen
1. **View Case Information**
   - Should display:
     - Case reference number
     - Status and priority
     - Patient information (masked if privacy required)
     - Treatment type
     - Clinical information
     - Documents list

2. **View Documents**
   - Tap on document in documents section
   - Should open document viewer
   - Should allow zoom, pan, scroll
   - Test with PDF and image files

3. **Test Medical Opinion Form**
   - Scroll to opinion form
   - Should have sections:
     - Clinical Assessment (required)
     - Diagnosis
     - Treatment Recommendation
     - Treatment Plan
   - Fill in required fields
   - Test auto-save (wait 30 seconds)
   - Test validation (try submitting empty)

4. **Submit Medical Opinion**
   - Fill all required fields
   - Tap "Submit Opinion"
   - Should show loading indicator
   - Should show success message
   - Case status should update
   - Should navigate back to cases list

5. **Save Draft**
   - Fill form partially
   - Tap "Save Draft"
   - Should save without submitting
   - Reload case → Draft should be restored

---

### Phase 4: Appointments

#### 4.1 Appointments List
1. **View Appointments**
   - Navigate to Appointments tab
   - Should show list of appointments
   - Should display:
     - Date and time
     - Patient name
     - Appointment type
     - Status (Confirmed, Pending, Completed)

2. **Test Filters**
   - Filter by status (All, Upcoming, Past, Today)
   - Filter by type (Video, In-Person)
   - Verify filtering works correctly

3. **Test Appointment Selection**
   - Tap on appointment
   - Should show appointment details

#### 4.2 Video Consultation
1. **Join Video Call**
   - Tap "Join Video Call" on appointment
   - Should navigate to video screen
   - Should request camera/microphone permissions
   - Should show video feed

2. **Test Video Controls**
   - Toggle camera on/off
   - Mute/unmute microphone
   - Switch camera (front/back)
   - End call

3. **Test During Call**
   - View case information during call
   - Take notes during call
   - Test chat feature (if available)

4. **Test Post-Call**
   - End call
   - Should prompt to save notes
   - Should update case status
   - Should allow scheduling follow-up

---

### Phase 5: Messages & Notifications

#### 5.1 Messages
1. **View Messages**
   - Navigate to Messages tab
   - Should show conversation list
   - Should show unread count badges

2. **Open Conversation**
   - Tap on conversation
   - Should show message thread
   - Should display:
     - Message bubbles
     - Timestamps
     - Read receipts (if available)

3. **Send Message**
   - Type message
   - Tap send
   - Should appear in thread
   - Should show sending status

4. **Test Attachments**
   - Tap attachment button
   - Select file/image
   - Send message with attachment
   - Should display attachment preview

#### 5.2 Notifications
1. **View Notifications**
   - Navigate to Notifications tab
   - Should show list of notifications
   - Should display:
     - Notification type icon
     - Title and message
     - Timestamp
     - Unread indicator

2. **Test Notification Actions**
   - Tap on notification
   - Should navigate to related screen (case, appointment, etc.)
   - Should mark as read

3. **Test Filters**
   - Filter by type (All, Unread, By Type)
   - Verify filtering works

4. **Mark as Read**
   - Tap "Mark as Read" on notification
   - Unread count should decrease
   - Notification should update

---

### Phase 6: Profile & Settings

#### 6.1 Profile
1. **View Profile**
   - Navigate to Profile tab
   - Should display:
     - Name and title
     - Photo
     - Specialization
     - Hospital affiliation
     - Professional information
     - Performance metrics

2. **Edit Profile**
   - Tap "Edit Profile"
   - Update information
   - Save changes
   - Should update and reflect changes

#### 6.2 Settings
1. **View Settings**
   - Navigate to Settings tab
   - Should show settings categories:
     - Account
     - Notifications
     - Privacy & Security
     - App Preferences
     - Clinical Preferences

2. **Test Notification Settings**
   - Toggle push notifications
   - Configure notification types
   - Save settings
   - Verify changes persist

3. **Test Privacy Settings**
   - Configure privacy options
   - Enable/disable screen capture protection
   - Set auto-lock timer

4. **Test App Preferences**
   - Change theme (if available)
   - Change language (if available)
   - Configure offline mode

5. **Test Logout**
   - Tap "Logout" in settings
   - Should return to login screen
   - Should clear all data

---

## Feature Testing Checklist

### Core Features
- [ ] Login with email/password
- [ ] Biometric authentication (if available)
- [ ] Dashboard with metrics
- [ ] Cases list with search and filters
- [ ] Case detail view
- [ ] Document viewing
- [ ] Medical opinion submission
- [ ] Draft saving
- [ ] Appointments list
- [ ] Video consultation
- [ ] Messages/chat
- [ ] Notifications
- [ ] Profile viewing and editing
- [ ] Settings configuration

### Advanced Features
- [ ] Offline mode
- [ ] Pull to refresh
- [ ] Error handling
- [ ] Loading states
- [ ] Empty states
- [ ] Form validation
- [ ] Image/document upload
- [ ] Real-time updates (if implemented)

### Performance
- [ ] App launch time < 2 seconds
- [ ] Screen transitions smooth
- [ ] List scrolling smooth
- [ ] Image loading optimized
- [ ] No memory leaks

### Security
- [ ] Secure credential storage
- [ ] Token expiration handling
- [ ] Session timeout
- [ ] Screen capture protection (if enabled)
- [ ] Biometric authentication

---

## Known Issues & Limitations

### Current Limitations
1. **Rich Text Editor**: Basic text input, not full rich text editor
2. **Opinion Templates**: Not yet implemented
3. **Calendar View**: Only list view available
4. **Document Annotation**: Not yet implemented
5. **Voice Messages**: Not yet implemented
6. **Performance Analytics**: Not yet implemented

### Known Issues
- Chart library may require additional native dependencies
- Video call may require WebRTC server configuration
- Offline mode has limited functionality

---

## Troubleshooting

### App Won't Start
1. **Check Node version**: `node --version` (should be 18+)
2. **Clear cache**: `expo start -c`
3. **Reinstall dependencies**: `rm -rf node_modules && npm install`

### API Connection Issues
1. **Check backend is running**: `curl http://localhost:3001/api/health`
2. **Check API URL**: Verify `EXPO_PUBLIC_API_URL` in `.env`
3. **Check network**: For physical device, use machine's IP address
4. **Check CORS**: Backend should allow requests from Expo

### Login Issues
1. **Verify credentials**: Use test credentials from this guide
2. **Check backend logs**: Look for authentication errors
3. **Clear app data**: Uninstall and reinstall app
4. **Check token storage**: Verify SecureStore is working

### Dashboard Not Loading
1. **Check API endpoint**: `/api/doctor/dashboard` should return data
2. **Check doctor profile**: Doctor must be linked to User account
3. **Check hospital association**: Doctor must have hospitalId
4. **Check network**: Verify internet connection

### Cases Not Showing
1. **Check case assignments**: Doctor must have assigned cases
2. **Check API response**: Verify `/api/doctor/cases` returns data
3. **Check filters**: Clear all filters
4. **Check permissions**: Doctor must be verified

### Video Call Issues
1. **Check permissions**: Camera and microphone permissions required
2. **Check WebRTC server**: Signaling server must be running
3. **Check network**: Stable internet connection required
4. **Check device**: Physical device recommended for testing

---

## Additional Notes

### Testing on Physical Device
1. Ensure device and computer are on same network
2. Update API URL to computer's IP address
3. Use `http://` not `https://` for local development
4. May need to configure firewall

### Testing on Emulator/Simulator
1. Use `localhost` or `127.0.0.1` for API URL
2. iOS Simulator: Use `localhost`
3. Android Emulator: Use `10.0.2.2` instead of `localhost`

### Backend Requirements
- Backend must be running on port 3001
- Database must have test data
- Doctor users must be created and verified
- Cases must be assigned to doctors
- Hospitals must exist and be linked to doctors

---

## Support

For issues or questions:
1. Check backend logs: `backend/api/logs/`
2. Check mobile app logs: Expo DevTools
3. Review API documentation: `docs/ARCHITECTURE_UNIFIED_BACKEND.md`
4. Review feature plan: `docs/MOBILE_DOCTOR_APP_FEATURE_PLAN.md`

---

**Last Updated:** January 2025  
**Maintained By:** Development Team
