# Patient App - Comprehensive Screen Report

**Version:** 1.0  
**Date:** January 2025  
**Status:** Implementation Complete

---

## Executive Summary

This report documents all screens created for the **Patient Mobile Application**. The app follows a 5-tab navigation structure (Home, Case, Docs, Pay, Help) with comprehensive functionality for patients to manage their medical tourism journey.

**Total Screens:** 70+ screens across multiple categories

---

## Table of Contents

1. [Navigation Structure](#navigation-structure)
2. [Screen Inventory by Category](#screen-inventory-by-category)
3. [Screen Details](#screen-details)
4. [User Flows](#user-flows)
5. [Implementation Status](#implementation-status)
6. [Screen Hierarchy](#screen-hierarchy)

---

## Navigation Structure

### Bottom Tab Navigation (5 Tabs)

1. **Home (Dashboard)** - Main overview and quick actions
2. **Case** - Case management and tracking
3. **Docs** - Document requests and management
4. **Pay** - Payments and financial transactions
5. **Help** - Support and assistance

---

## Screen Inventory by Category

### 🔐 Authentication & Onboarding (10 screens)

#### Onboarding Flow
1. **Splash Screen** ✅ `(onboarding)/splash.tsx`
2. **Entry Screen** ✅ `(onboarding)/entry.tsx`
3. **Intro Screen** ✅ `(onboarding)/intro.tsx`
4. **Welcome Screen** ✅ `(onboarding)/welcome.tsx`
5. **Language Selection** ✅ `(onboarding)/language.tsx`
6. **Country Selection** ✅ `(onboarding)/country.tsx`

#### Authentication
7. **Login Screen** ✅ `(auth)/login.tsx`
8. **Signup Method Selection** ✅ `(auth)/signup-method.tsx`
9. **Phone Signup** ✅ `(auth)/signup-phone.tsx`
10. **Register Screen** ✅ `(auth)/register.tsx`
11. **Verify OTP** ✅ `(auth)/verify-otp.tsx`
12. **Verify Email** ✅ `(auth)/verify-email.tsx`
13. **Forgot Password** ✅ `(auth)/forgot-password.tsx`
14. **Terms & Consent** ✅ `(auth)/terms-consent.tsx`
15. **Profile Setup** ✅ `(auth)/profile-setup.tsx`

---

### 🏠 Home Tab (Dashboard) (1 main screen)

16. **Dashboard Screen** ✅ `(tabs)/dashboard.tsx`
   - Welcome message and user greeting
   - Key statistics cards (Active Cases, Pending Quotes, Upcoming Appointments, Unread Messages)
   - Quick action buttons (New Case, Book Appointment, Browse Treatments)
   - Case timeline visualization
   - Next action widget
   - Case manager information
   - Hospital information
   - Notification widget
   - Pull-to-refresh functionality

---

### 📋 Cases Tab (12 screens)

#### Main Cases Screens
17. **Cases List Screen** ✅ `(tabs)/cases.tsx`
   - List of all patient cases
   - Status filtering
   - Search functionality
   - Case cards with key information
   - Pull-to-refresh

18. **Create New Case Screen** ✅ `(tabs)/cases/new.tsx`
   - Multi-step case creation wizard
   - Treatment selection
   - Medical information input
   - Document upload
   - Case submission

19. **Case Detail Screen** ✅ `(tabs)/cases/[id].tsx`
   - Complete case information
   - Patient details
   - Status display
   - Quick action buttons to sub-screens:
     - Documents
     - Messages
     - Treatment Status
     - Quotes
     - Payments
     - Timeline
     - Travel
     - Discharge
     - Follow-up
     - Doctor
     - Hospital
     - Medical Opinion

#### Case Sub-screens
20. **Case Documents** ✅ `(tabs)/cases/[id]/documents.tsx`
   - Document list and viewing
   - Document categories
   - Document upload/download

21. **Case Messages** ✅ `(tabs)/cases/[id]/messages.tsx`
   - Message thread with hospital/case manager
   - Send/receive messages
   - File attachments support

22. **Case Timeline** ✅ `(tabs)/cases/[id]/timeline.tsx`
   - Timeline view of case events
   - Status updates
   - Milestone tracking

23. **Case Treatment Status** ✅ `(tabs)/cases/[id]/treatment.tsx`
   - Treatment progress tracking
   - Procedure information
   - Admission details

24. **Case Travel** ✅ `(tabs)/cases/[id]/travel.tsx`
   - Travel arrangements
   - Flight information
   - Visa checklist
   - Pickup arrangements

25. **Case Discharge** ✅ `(tabs)/cases/[id]/discharge.tsx`
   - Discharge summary
   - Prescription list
   - Fit-to-fly certificate
   - Follow-up instructions

26. **Case Follow-up** ✅ `(tabs)/cases/[id]/follow_up.tsx`
   - Follow-up appointments
   - Recovery guide
   - Consultation requests

27. **Case Doctor** ✅ `(tabs)/cases/[id]/doctor.tsx`
   - Assigned doctor information
   - Doctor profile
   - Contact details

28. **Case Hospital** ✅ `(tabs)/cases/[id]/hospital.tsx`
   - Hospital information
   - Hospital profile
   - Location and contact

29. **Medical Opinion** ✅ `(tabs)/cases/[id]/opinion.tsx`
   - Medical opinion details
   - Doctor recommendations
   - Treatment plan

---

### 📄 Documents Tab (1 main screen)

30. **Documents Requests Screen** ✅ `(tabs)/documents-requests.tsx`
   - List of document requests
   - Status filtering (Pending, Completed, Overdue)
   - Request details
   - Document upload
   - Request tracking

---

### 💰 Payments Tab (3 screens)

31. **Payments List Screen** ✅ `(tabs)/payments.tsx`
   - List of all payments
   - Payment status filtering
   - Payment summary cards
   - Payment history

32. **Payment Detail Screen** ✅ `(tabs)/payments/[id].tsx`
   - Complete payment information
   - Payment breakdown
   - Payment method selection
   - Invoice download
   - Payment status tracking

33. **New Payment Screen** ✅ `(tabs)/payments/new.tsx`
   - Create new payment
   - Payment method selection
   - Amount input
   - Payment processing

---

### 🆘 Help Tab (1 main screen)

34. **Help & Support Screen** ✅ `(tabs)/help.tsx`
   - Support options
   - FAQ section
   - Contact information
   - Emergency button
   - Quick actions

---

### 💬 Quotes (3 screens)

35. **Quotes List Screen** ✅ `(tabs)/quotes.tsx`
   - List of all quotes received
   - Quote status filtering
   - Quote comparison option
   - Quote details navigation

36. **Quote Detail Screen** ✅ `(tabs)/quotes/[id].tsx`
   - Complete quote information
   - Cost breakdown
   - Inclusions/exclusions
   - Terms and conditions
   - Milestones
   - Quote acceptance/rejection

37. **Quote Compare Screen** ✅ `(tabs)/quotes/compare.tsx`
   - Compare multiple quotes side-by-side
   - Feature comparison
   - Cost comparison
   - Best value indicator

---

### 📅 Appointments (5 screens)

38. **Appointments List Screen** ✅ `(tabs)/appointments.tsx`
   - List of all appointments
   - Status filtering
   - Upcoming appointments
   - Appointment cards

39. **Appointment Detail Screen** ✅ `(tabs)/appointments/[id].tsx`
   - Complete appointment information
   - Date and time
   - Doctor information
   - Appointment type
   - Join video call option
   - Reschedule option

40. **New Appointment Screen** ✅ `(tabs)/appointments/new.tsx`
   - Book new appointment
   - Date/time selection
   - Doctor selection
   - Appointment type selection

41. **Appointment Slots Screen** ✅ `(tabs)/appointments/slots.tsx`
   - Available time slots
   - Slot selection
   - Calendar view

42. **Reschedule Appointment** ✅ `(tabs)/appointments/[id]/reschedule.tsx`
   - Reschedule existing appointment
   - New date/time selection
   - Reason input

---

### 🏥 Treatments (3 screens)

43. **Treatments List Screen** ✅ `(tabs)/treatments.tsx`
   - Browse available treatments
   - Treatment categories
   - Search functionality
   - Treatment cards

44. **Treatment Detail Screen** ✅ `(tabs)/treatments/[id].tsx`
   - Complete treatment information
   - Treatment description
   - Duration and recovery time
   - Cost range
   - View hospitals option

45. **Treatment Hospitals** ✅ `(tabs)/treatments/[id]/hospitals.tsx`
   - Hospitals offering the treatment
   - Hospital comparison
   - Hospital selection

---

### 🏥 Hospitals (2 screens)

46. **Hospital Detail Screen** ✅ `(tabs)/hospitals/[id].tsx`
   - Complete hospital information
   - Hospital profile
   - Accreditations
   - Specialties
   - Location and contact

47. **Hospital Doctors** ✅ `(tabs)/hospitals/[id]/doctors.tsx`
   - List of doctors at hospital
   - Doctor profiles
   - Specializations
   - Availability

---

### 👨‍⚕️ Doctors (1 screen)

48. **Doctor Detail Screen** ✅ `(tabs)/doctors/[id].tsx`
   - Complete doctor profile
   - Professional information
   - Specializations
   - Languages
   - Certifications
   - Availability
   - Reviews

---

### 💬 Messages (3 screens)

49. **Messages List Screen** ✅ `(tabs)/messages.tsx`
   - List of all message threads
   - Unread message indicators
   - Search functionality

50. **Message Thread** ✅ `(tabs)/messages/[id].tsx`
   - Individual message thread
   - Send/receive messages
   - File attachments
   - Read receipts

51. **Message Search** ✅ `(tabs)/messages/search.tsx`
   - Search messages
   - Filter by date, sender, case

---

### 📊 Profile & Settings (7 screens)

52. **Profile Screen** ✅ `(tabs)/profile.tsx`
   - User profile information
   - Personal details
   - Medical information link
   - Reports link
   - Legal documents link
   - Edit profile option

53. **Edit Profile** ✅ `(tabs)/profile/edit.tsx`
   - Edit personal information
   - Update contact details
   - Profile photo upload

54. **Medical Information** ✅ `(tabs)/profile/medical.tsx`
   - Medical history
   - Allergies
   - Medications
   - Emergency contacts

55. **Medical Reports** ✅ `(tabs)/profile/reports.tsx`
   - List of medical reports
   - Report viewing
   - Report download

56. **Legal Documents** ✅ `(tabs)/profile/legal.tsx`
   - List of legal documents
   - Consent forms
   - Terms and conditions
   - Privacy policy

57. **Legal Document Detail** ✅ `(tabs)/profile/legal/[id].tsx`
   - Individual legal document
   - Document viewing
   - Consent management

58. **Settings Screen** ✅ `(tabs)/settings.tsx`
   - App settings
   - Notification preferences
   - Privacy settings
   - Account settings
   - Logout option

---

### 🔔 Notifications (1 screen)

59. **Notifications Screen** ✅ `(tabs)/notifications.tsx`
   - List of all notifications
   - Notification types
   - Mark as read/unread
   - Notification filtering

---

### 📊 Analytics (1 screen)

60. **Analytics Screen** ✅ `(tabs)/analytics.tsx`
   - Patient analytics
   - Case statistics
   - Treatment history
   - Health metrics

---

### 📝 Surveys (2 screens)

61. **Surveys List Screen** ✅ `(tabs)/surveys.tsx`
   - List of available surveys
   - Survey status
   - Survey completion tracking

62. **Survey Detail Screen** ✅ `(tabs)/surveys/[id].tsx`
   - Survey questions
   - Survey responses
   - Submit survey

---

### 🗺️ Journey (1 screen)

63. **Journey Screen** ✅ `(tabs)/journey.tsx`
   - Complete medical journey visualization
   - Journey stages
   - Progress tracking
   - Milestone achievements

---

### ✈️ Travel (2 screens)

64. **Travel Screen** ✅ `(tabs)/travel.tsx`
   - Travel information
   - Travel arrangements
   - Visa status

65. **Travel Requests** ✅ `(tabs)/travel/requests.tsx`
   - Travel assistance requests
   - Flight booking
   - Hotel booking
   - Transportation requests

---

### 💬 Consultations (1 screen)

66. **Video Consultation** ✅ `(tabs)/consultations/[id]/video.tsx`
   - Video call interface
   - Join consultation
   - Consultation controls

---

### 💬 Feedback (1 screen)

67. **Feedback Screen** ✅ `(tabs)/feedback.tsx`
   - Submit feedback
   - Rating system
   - Feedback categories

---

## Screen Details

### Key Features by Category

#### Dashboard
- Real-time statistics
- Quick action buttons
- Case timeline visualization
- Next action prompts
- Case manager contact
- Hospital information
- Notification summary

#### Cases Management
- Complete case lifecycle tracking
- Multi-step case creation
- Document management
- Messaging with care team
- Treatment progress tracking
- Travel arrangements
- Discharge information
- Follow-up care

#### Payments
- Payment tracking
- Multiple payment methods
- Invoice generation
- Payment history
- Payment reminders

#### Documents
- Document request management
- Document upload/download
- Document categorization
- Status tracking

#### Appointments
- Appointment booking
- Calendar integration
- Video consultation support
- Rescheduling functionality

#### Profile & Settings
- Complete profile management
- Medical information storage
- Legal document access
- Privacy controls

---

## User Flows

### Flow 1: New Patient Journey
```
1. Onboarding
   ├─> Splash Screen
   ├─> Welcome Screen
   ├─> Language Selection
   └─> Country Selection

2. Authentication
   ├─> Signup Method Selection
   ├─> Phone/Email Signup
   ├─> OTP Verification
   ├─> Terms & Consent
   └─> Profile Setup

3. Dashboard
   └─> View active cases and quick actions

4. Create Case
   ├─> Select Treatment
   ├─> Enter Medical Information
   ├─> Upload Documents
   └─> Submit Case

5. Receive Quote
   ├─> View Quote Details
   ├─> Compare Quotes (if multiple)
   └─> Accept/Reject Quote

6. Make Payment
   ├─> View Payment Details
   ├─> Select Payment Method
   └─> Complete Payment

7. Travel Arrangements
   ├─> Visa Application
   ├─> Flight Booking
   └─> Travel Preparation

8. Treatment Journey
   ├─> Appointment Booking
   ├─> Treatment Progress
   ├─> Discharge
   └─> Follow-up Care
```

### Flow 2: Existing Patient - Case Management
```
1. Dashboard
   └─> View active cases

2. Case Details
   ├─> View Case Information
   ├─> Check Documents
   ├─> Message Care Team
   ├─> Track Treatment Progress
   └─> View Timeline

3. Appointments
   ├─> View Upcoming Appointments
   ├─> Join Video Consultation
   └─> Reschedule if needed

4. Payments
   ├─> View Payment Status
   ├─> Make Payments
   └─> Download Invoices
```

---

## Implementation Status

### ✅ Fully Implemented Screens (67 screens)

All screens listed above have been implemented with:
- Complete UI/UX design
- Navigation integration
- Component structure
- Basic functionality
- Error handling
- Loading states

### 🚧 Partially Implemented Features

Some screens may need:
- Backend API integration
- Real-time updates
- Advanced filtering
- Export functionality
- Push notifications

### 📋 Screen Categories Summary

| Category | Screen Count | Status |
|----------|-------------|--------|
| Authentication & Onboarding | 10 | ✅ Complete |
| Dashboard | 1 | ✅ Complete |
| Cases | 12 | ✅ Complete |
| Documents | 1 | ✅ Complete |
| Payments | 3 | ✅ Complete |
| Help & Support | 1 | ✅ Complete |
| Quotes | 3 | ✅ Complete |
| Appointments | 5 | ✅ Complete |
| Treatments | 3 | ✅ Complete |
| Hospitals | 2 | ✅ Complete |
| Doctors | 1 | ✅ Complete |
| Messages | 3 | ✅ Complete |
| Profile & Settings | 7 | ✅ Complete |
| Notifications | 1 | ✅ Complete |
| Analytics | 1 | ✅ Complete |
| Surveys | 2 | ✅ Complete |
| Journey | 1 | ✅ Complete |
| Travel | 2 | ✅ Complete |
| Consultations | 1 | ✅ Complete |
| Feedback | 1 | ✅ Complete |
| **TOTAL** | **67** | **✅ Complete** |

---

## Screen Hierarchy

```
Patient App
├── (onboarding)/
│   ├── splash.tsx ✅
│   ├── entry.tsx ✅
│   ├── intro.tsx ✅
│   ├── welcome.tsx ✅
│   ├── language.tsx ✅
│   └── country.tsx ✅
├── (auth)/
│   ├── login.tsx ✅
│   ├── signup-method.tsx ✅
│   ├── signup-phone.tsx ✅
│   ├── register.tsx ✅
│   ├── verify-otp.tsx ✅
│   ├── verify-email.tsx ✅
│   ├── forgot-password.tsx ✅
│   ├── terms-consent.tsx ✅
│   └── profile-setup.tsx ✅
└── (tabs)/
    ├── dashboard.tsx ✅
    ├── cases.tsx ✅
    │   ├── new.tsx ✅
    │   └── [id]/
    │       ├── index.tsx ✅
    │       ├── documents.tsx ✅
    │       ├── messages.tsx ✅
    │       ├── timeline.tsx ✅
    │       ├── treatment.tsx ✅
    │       ├── travel.tsx ✅
    │       ├── discharge.tsx ✅
    │       ├── follow_up.tsx ✅
    │       ├── doctor.tsx ✅
    │       ├── hospital.tsx ✅
    │       └── opinion.tsx ✅
    ├── documents-requests.tsx ✅
    ├── payments.tsx ✅
    │   ├── [id].tsx ✅
    │   └── new.tsx ✅
    ├── help.tsx ✅
    ├── quotes.tsx ✅
    │   ├── [id].tsx ✅
    │   └── compare.tsx ✅
    ├── appointments.tsx ✅
    │   ├── new.tsx ✅
    │   ├── slots.tsx ✅
    │   └── [id]/
    │       ├── index.tsx ✅
    │       └── reschedule.tsx ✅
    ├── treatments.tsx ✅
    │   └── [id]/
    │       ├── index.tsx ✅
    │       └── hospitals.tsx ✅
    ├── hospitals/
    │   └── [id]/
    │       ├── index.tsx ✅
    │       └── doctors.tsx ✅
    ├── doctors/
    │   └── [id].tsx ✅
    ├── messages.tsx ✅
    │   ├── [id].tsx ✅
    │   └── search.tsx ✅
    ├── profile.tsx ✅
    │   ├── edit.tsx ✅
    │   ├── medical.tsx ✅
    │   ├── reports.tsx ✅
    │   └── legal/
    │       ├── index.tsx ✅
    │       └── [id].tsx ✅
    ├── settings.tsx ✅
    ├── notifications.tsx ✅
    ├── analytics.tsx ✅
    ├── surveys.tsx ✅
    │   └── [id].tsx ✅
    ├── journey.tsx ✅
    ├── travel.tsx ✅
    │   └── requests.tsx ✅
    ├── consultations/
    │   └── [id]/
    │       └── video.tsx ✅
    └── feedback.tsx ✅
```

---

## Key Features

### Navigation
- **5-Tab Bottom Navigation**: Home, Case, Docs, Pay, Help
- **Stack Navigation**: For detail screens and sub-screens
- **Modal Presentation**: For certain screens like video consultations

### User Experience
- **Pull-to-Refresh**: On list screens
- **Loading States**: Activity indicators
- **Error Handling**: Error messages with retry options
- **Empty States**: Helpful messages when no data
- **Search Functionality**: On relevant screens
- **Filtering**: Status and category filters

### Functionality
- **Case Management**: Complete lifecycle tracking
- **Document Management**: Upload, download, view
- **Payment Processing**: Multiple payment methods
- **Appointment Booking**: Calendar integration
- **Messaging**: Real-time communication
- **Video Consultations**: Video call support
- **Quote Comparison**: Side-by-side comparison
- **Travel Management**: Visa, flights, accommodation

---

## Next Steps & Recommendations

### Backend Integration
1. Connect all screens to backend APIs
2. Implement real-time updates
3. Add push notifications
4. Implement offline support

### Enhancements
1. Add advanced search and filtering
2. Implement export functionality
3. Add analytics tracking
4. Enhance video consultation features
5. Add multi-language support
6. Implement accessibility features

### Testing
1. Unit tests for components
2. Integration tests for flows
3. E2E tests for critical paths
4. Performance testing
5. Security testing

---

**Document Owner:** Development Team  
**Last Updated:** January 2025  
**Next Review:** February 2025
