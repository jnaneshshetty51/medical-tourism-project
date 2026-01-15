# Mobile Doctor App - Comprehensive Feature Plan

**Version:** 1.0  
**Last Updated:** January 2025  
**Status:** Planning Phase

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Current State Analysis](#current-state-analysis)
3. [Core Features & Screens](#core-features--screens)
4. [Detailed User Flows](#detailed-user-flows)
5. [Screen Specifications](#screen-specifications)
6. [Technical Requirements](#technical-requirements)
7. [Implementation Roadmap](#implementation-roadmap)

---

## Executive Summary

The Mobile Doctor App is a React Native application built with Expo SDK 54, designed to enable doctors to manage their assigned medical cases, provide clinical opinions, conduct video consultations, and track their professional activities within the medical tourism platform.

### Key Objectives
- Enable doctors to review and assess patient cases efficiently
- Facilitate medical opinion submission and treatment planning
- Support real-time video consultations with patients
- Provide comprehensive case management and tracking
- Maintain clinical data privacy and security

---

## Current State Analysis

### Existing Features ✅
- **Authentication**: Login with email/password
- **Dashboard**: Basic stats and recent cases overview
- **Cases Management**: List view and detail view
- **Medical Opinions**: Submit/update medical opinions and treatment plans
- **Appointments**: View upcoming and past appointments
- **Video Consultations**: Basic video call integration
- **Notifications**: Push notifications for case assignments
- **Profile**: Basic profile viewing and editing
- **Settings**: App configuration

### Technology Stack
- **Framework**: React Native with Expo SDK 54
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand + React Query
- **UI Library**: React Native Paper
- **Video**: React Native WebRTC
- **Notifications**: Expo Notifications

---

## Core Features & Screens

### 1. Authentication & Onboarding

#### 1.1 Login Screen
**Purpose**: Secure authentication for doctors

**Features**:
- Email/password login
- Biometric authentication (Face ID/Touch ID)
- "Remember me" option
- Forgot password flow
- Hospital/Institution selection (if doctor has multiple affiliations)

**UI Elements**:
- Logo and branding
- Email input field
- Password input (with show/hide toggle)
- Login button
- Forgot password link
- Biometric login button (if available)

**Validation**:
- Email format validation
- Password strength requirements
- Error message display

---

#### 1.2 Onboarding Flow (New Feature)
**Purpose**: Guide new doctors through app features

**Screens**:
1. **Welcome Screen**: Introduction to the app
2. **Permissions Screen**: Request camera, microphone, notifications
3. **Profile Setup**: Complete profile information
4. **Tutorial**: Interactive walkthrough of key features

---

### 2. Dashboard

#### 2.1 Enhanced Dashboard Screen
**Purpose**: Central hub showing doctor's activity overview

**Key Metrics Cards**:
- **Active Cases**: Number of cases requiring attention
- **Pending Opinions**: Cases awaiting medical opinion submission
- **Upcoming Appointments**: Next 3 appointments
- **Completion Rate**: Percentage of completed cases this month
- **Response Time**: Average time to submit opinions
- **Patient Satisfaction**: Average rating from patients

**Quick Actions**:
- View all cases
- Schedule appointment
- View calendar
- Emergency cases alert

**Recent Activity Feed**:
- New case assignments
- Appointment reminders
- Patient messages
- System notifications

**Visualizations**:
- Weekly case load chart
- Monthly completion trend
- Specialization distribution

---

### 3. Cases Management

#### 3.1 Cases List Screen
**Purpose**: View all assigned cases with filtering and search

**Features**:
- **Filter Options**:
  - Status (Pending, In Progress, Completed, Urgent)
  - Treatment Type
  - Assignment Date
  - Priority Level
- **Search**: By patient name, case reference, treatment type
- **Sort Options**: Date, Priority, Status, Patient Name
- **Pull to Refresh**: Update case list
- **Infinite Scroll**: Load more cases

**Case Card Display**:
- Patient name (masked if privacy required)
- Treatment type
- Case reference number
- Assignment date
- Status badge (color-coded)
- Priority indicator
- Days since assignment
- Action required indicator

**Empty States**:
- No cases assigned
- No cases matching filters

---

#### 3.2 Case Detail Screen (Enhanced)
**Purpose**: Comprehensive case review and medical opinion submission

**Sections**:

**A. Case Header**
- Case reference number
- Status badge
- Priority indicator
- Assignment role (Primary, Assistant, Consultant)
- Days remaining (if due date set)

**B. Patient Information** (Privacy-Filtered)
- Name
- Age/Gender
- Country
- Medical history summary
- Allergies and contraindications
- ⚠️ Contact info masked (privacy protection)

**C. Clinical Information**
- Treatment type
- Patient narrative
- Medical history
- Current medications
- Previous treatments
- Diagnostic reports summary

**D. Documents Section**
- **Medical Reports**: Lab results, imaging, pathology
- **Previous Records**: Historical medical documents
- **Test Results**: Diagnostic test outcomes
- **View/Download**: Tap to view full document
- **Document Categories**: Organized by type
- **Upload Date**: When document was added
- **Thumbnail Preview**: For images/PDFs

**E. Medical Opinion Form** (Enhanced)
- **Rich Text Editor**: Formatting options for opinion
- **Templates**: Pre-built opinion templates by specialty
- **Voice Input**: Dictate opinion using speech-to-text
- **Attachments**: Attach supporting documents
- **Sections**:
  - Clinical Assessment (required)
  - Diagnosis
  - Treatment Recommendation
  - Treatment Plan (detailed)
  - Risks & Benefits Analysis
  - Alternative Options
  - Urgency Level (URGENT, MODERATE, ROUTINE)
  - Estimated Duration
  - Recovery Time
  - Pre-treatment Requirements
- **Character Counters**: For each section
- **Auto-save**: Draft saved automatically
- **Validation**: Required fields highlighted

**F. Previous Submissions**
- History of all submitted opinions
- Revision requests (if any)
- Admin feedback
- Status of each submission

**G. Case Timeline**
- Chronological view of case events
- Assignment date
- Document uploads
- Opinion submissions
- Status changes
- Patient interactions
- Filter by event type

**H. Messages/Communication**
- Secure messaging with patient (if enabled)
- Questions from patient
- Responses from doctor
- File attachments in messages
- Read receipts

**I. Related Cases**
- Similar cases (if applicable)
- Previous cases for same patient (if accessible)

**Actions**:
- Submit Opinion
- Save Draft
- Request More Information
- Decline Case (with reason)
- Schedule Consultation
- View Full Patient History (if authorized)

---

#### 3.3 Case Filters & Search Screen
**Purpose**: Advanced filtering and search capabilities

**Filters**:
- Status (multi-select)
- Treatment Type (multi-select)
- Priority Level
- Date Range (assigned date)
- Specialization
- Urgency
- Has Pending Opinion
- Has Documents

**Search**:
- Full-text search across:
  - Patient name
  - Case reference
  - Treatment type
  - Medical notes
  - Opinion content

**Saved Filters**:
- Save frequently used filter combinations
- Quick access to saved filters

---

### 4. Medical Opinion Management

#### 4.1 Opinion Templates Screen (New Feature)
**Purpose**: Create and manage reusable opinion templates

**Features**:
- **Template Library**: Pre-built templates by specialty
- **Custom Templates**: Create personal templates
- **Template Categories**:
  - General Consultation
  - Pre-surgery Assessment
  - Post-treatment Review
  - Follow-up Evaluation
- **Template Editor**: Rich text with placeholders
- **Variables**: Auto-fill patient/case data
- **Share Templates**: Share with hospital team

---

#### 4.2 Opinion History Screen (New Feature)
**Purpose**: View all submitted opinions and their status

**Features**:
- List of all opinions (submitted, draft, rejected)
- Filter by status, date, case
- View opinion details
- Edit/Resubmit rejected opinions
- Download opinions as PDF
- Compare opinion versions

---

### 5. Appointments & Consultations

#### 5.1 Enhanced Appointments Screen
**Purpose**: Manage all appointments and consultations

**Views**:
- **List View**: Chronological list
- **Calendar View**: Monthly/weekly calendar
- **Day View**: Hourly schedule for selected day

**Appointment Types**:
- Video Consultation
- In-Person Consultation
- Follow-up Appointment
- Case Review Meeting

**Appointment Card**:
- Patient name
- Appointment type icon
- Date and time
- Duration
- Status (Confirmed, Pending, Completed, Cancelled)
- Case reference (if linked)
- Meeting link (for video)
- Location (for in-person)
- Notes/Agenda

**Actions**:
- Join Video Call
- Reschedule
- Cancel
- Add Notes
- View Case Details
- Send Reminder

**Filters**:
- All, Upcoming, Past, Today
- By type
- By status

---

#### 5.2 Appointment Detail Screen (New Feature)
**Purpose**: Detailed view of appointment with all information

**Sections**:
- Appointment Information
- Patient Details
- Case Information (if linked)
- Agenda/Notes
- Meeting Details (for video)
- Location Details (for in-person)
- Preparation Checklist
- Post-appointment Notes

**Actions**:
- Join/Start Video Call
- Reschedule
- Cancel
- Add Notes
- View Case
- Contact Patient (if enabled)

---

#### 5.3 Video Consultation Screen (Enhanced)
**Purpose**: Conduct video consultations with patients

**Features**:
- **Video/Audio Controls**:
  - Toggle camera
  - Mute/unmute
  - Switch camera (front/back)
  - Screen share
  - Recording (with consent)
- **Call Quality Indicators**: Connection status, bandwidth
- **Participant List**: See all participants
- **Chat**: Text chat during call
- **Screen Controls**:
  - End call
  - Minimize (picture-in-picture)
  - Full screen toggle
- **Pre-call Setup**:
  - Test camera/microphone
  - Check internet connection
  - Review case notes
- **During Call**:
  - View case information
  - Take notes
  - Share documents
  - Record consultation (with consent)
- **Post-call**:
  - Save notes
  - Update case status
  - Schedule follow-up
  - Generate consultation summary

**Technical Requirements**:
- WebRTC integration
- Screen capture protection
- End-to-end encryption
- Bandwidth optimization
- Low-latency streaming

---

#### 5.4 Calendar Integration (New Feature)
**Purpose**: Visual calendar view of appointments

**Views**:
- **Month View**: Full month calendar
- **Week View**: Weekly schedule
- **Day View**: Hourly breakdown

**Features**:
- Color-coded appointment types
- Drag-and-drop rescheduling
- Quick add appointment
- Availability indicators
- Conflict detection
- Sync with device calendar (optional)

---

### 6. Documents Management

#### 6.1 Documents Library Screen (New Feature)
**Purpose**: Centralized document management

**Features**:
- **Document Categories**:
  - Medical Reports
  - Lab Results
  - Imaging (X-rays, MRIs, CT scans)
  - Pathology Reports
  - Previous Records
  - Certificates
- **Document Viewer**:
  - PDF viewer
  - Image viewer (zoom, pan)
  - DICOM viewer (for medical imaging)
- **Actions**:
  - View
  - Download
  - Share (secure)
  - Annotate (add notes/markings)
  - Compare (side-by-side)
- **Search**: Search documents by name, type, date
- **Filters**: By case, type, date, patient
- **Offline Access**: Download for offline viewing

---

#### 6.2 Document Viewer Screen (New Feature)
**Purpose**: Full-screen document viewing with annotation

**Features**:
- **Viewing**:
  - Zoom in/out
  - Pan
  - Rotate
  - Full screen
- **Annotation Tools**:
  - Highlight text
  - Add notes
  - Draw markings
  - Add arrows/labels
- **Comparison**: View two documents side-by-side
- **Sharing**: Share annotated document securely

---

### 7. Communication

#### 7.1 Messages Screen (New Feature)
**Purpose**: Secure messaging with patients and team

**Features**:
- **Conversation List**:
  - Patient conversations
  - Team/hospital conversations
  - Unread message indicators
- **Message Thread**:
  - Text messages
  - File attachments
  - Image sharing
  - Read receipts
  - Delivery status
- **Compose**:
  - Rich text editor
  - Attach files
  - Voice message
  - Quick replies
- **Notifications**: Push notifications for new messages
- **Search**: Search message history

**Security**:
- End-to-end encryption
- Message expiration (optional)
- Screenshot detection
- Secure file transfer

---

### 8. Notifications

#### 8.1 Enhanced Notifications Screen
**Purpose**: Manage all app notifications

**Notification Types**:
- Case assignments
- Appointment reminders
- Opinion submission requests
- Patient messages
- System updates
- Admin communications

**Features**:
- **Grouping**: By type, date
- **Actions**: Quick actions from notification
- **Filters**: Unread, All, By type
- **Settings**: Notification preferences
- **Mark as Read**: Individual or bulk
- **Clear All**: Clear all notifications

**Notification Card**:
- Type icon
- Title
- Message preview
- Timestamp
- Action buttons
- Related case/appointment link

---

### 9. Profile & Settings

#### 9.1 Enhanced Profile Screen
**Purpose**: Manage doctor profile and professional information

**Sections**:
- **Personal Information**:
  - Name, title
  - Photo
  - Contact information
- **Professional Information**:
  - Specialization
  - Sub-specialty
  - Medical degree
  - University
  - License number
  - Years of experience
- **Credentials**:
  - Certifications
  - Memberships
  - Awards
  - Publications count
- **Performance Metrics**:
  - Total cases
  - Success rate
  - Average satisfaction
  - Response time
- **Availability**:
  - Current availability status
  - Max cases per month
  - Consultation fee
- **Languages**: Languages spoken
- **Bio**: Professional biography

**Actions**:
- Edit profile
- Upload photo
- Add credentials
- Update availability
- View verification status

---

#### 9.2 Settings Screen (Enhanced)
**Purpose**: App configuration and preferences

**Settings Categories**:

**A. Account**
- Change password
- Two-factor authentication
- Biometric login
- Account deletion

**B. Notifications**
- Push notifications toggle
- Notification types (granular control)
- Quiet hours
- Sound/vibration preferences

**C. Privacy & Security**
- Privacy settings
- Data sharing preferences
- Screen capture protection
- Auto-lock timer
- Session timeout

**D. App Preferences**
- Theme (Light/Dark/Auto)
- Language
- Date/time format
- Offline mode
- Cache management

**E. Clinical Preferences**
- Default opinion templates
- Auto-save drafts
- Document download preferences
- Consultation recording consent

**F. About**
- App version
- Terms of service
- Privacy policy
- Help & support
- Feedback
- Logout

---

### 10. Analytics & Reports (New Feature)

#### 10.1 Performance Dashboard
**Purpose**: Track professional performance metrics

**Metrics**:
- Cases completed (monthly/yearly)
- Average response time
- Patient satisfaction ratings
- Opinion acceptance rate
- Consultation completion rate
- Specialization breakdown

**Visualizations**:
- Charts and graphs
- Trend analysis
- Comparison with peers (anonymized)
- Goal tracking

---

#### 10.2 Reports Screen
**Purpose**: Generate and export professional reports

**Report Types**:
- Monthly activity report
- Case completion report
- Patient satisfaction report
- Performance summary

**Export Options**:
- PDF
- Excel
- Email
- Print

---

## Detailed User Flows

### Flow 1: New Case Assignment → Opinion Submission

```
1. Doctor receives push notification
   └─> "New case assigned: [Treatment Type]"

2. Doctor opens notification
   └─> Navigates to Case Detail Screen

3. Case Detail Screen loads
   ├─> Shows case information
   ├─> Patient details (masked)
   ├─> Clinical information
   └─> Documents list

4. Doctor reviews documents
   ├─> Opens medical reports
   ├─> Reviews lab results
   ├─> Examines imaging
   └─> Reviews patient history

5. Doctor prepares medical opinion
   ├─> Opens opinion form
   ├─> Uses template (optional)
   ├─> Fills clinical assessment
   ├─> Adds diagnosis
   ├─> Provides treatment recommendation
   ├─> Creates treatment plan
   └─> Sets urgency level

6. Doctor reviews and submits
   ├─> Reviews all sections
   ├─> Validates required fields
   ├─> Saves draft (optional)
   └─> Submits opinion

7. Confirmation
   ├─> Success message
   ├─> Case status updated
   └─> Notification sent to hospital/patient
```

---

### Flow 2: Video Consultation

```
1. Appointment reminder (15 min before)
   └─> Push notification

2. Doctor opens appointment
   └─> Appointment Detail Screen

3. Pre-call preparation
   ├─> Reviews case notes
   ├─> Checks camera/microphone
   ├─> Tests internet connection
   └─> Prepares agenda

4. Join call
   ├─> Taps "Join Video Call"
   ├─> Enters waiting room
   └─> Patient joins

5. During consultation
   ├─> Video/audio interaction
   ├─> Reviews case documents
   ├─> Takes notes
   ├─> Answers patient questions
   └─> Provides recommendations

6. End call
   ├─> Saves consultation notes
   ├─> Updates case status
   ├─> Schedules follow-up (if needed)
   └─> Generates summary
```

---

### Flow 3: Document Review & Annotation

```
1. Doctor opens case
   └─> Case Detail Screen

2. Navigates to Documents section
   └─> Documents Library

3. Selects document
   ├─> PDF/Image opens in viewer
   └─> Full-screen view

4. Reviews document
   ├─> Zooms in on details
   ├─> Pans to different areas
   └─> Examines findings

5. Adds annotations (optional)
   ├─> Highlights important sections
   ├─> Adds notes
   ├─> Draws markings
   └─> Adds labels

6. Saves annotations
   ├─> Annotations saved to document
   └─> Available for future reference

7. Uses in opinion
   ├─> References annotated document
   └─> Includes findings in opinion
```

---

## Screen Specifications

### Design System

**Colors**:
- Primary: #007AFF (Blue)
- Success: #34C759 (Green)
- Warning: #FF9500 (Orange)
- Error: #FF3B30 (Red)
- Background: #F5F5F5 (Light Gray)
- Surface: #FFFFFF (White)
- Text Primary: #000000
- Text Secondary: #666666

**Typography**:
- Headings: SF Pro Display, Bold
- Body: SF Pro Text, Regular
- Captions: SF Pro Text, Regular (smaller)

**Spacing**:
- Base unit: 8px
- Card padding: 16px
- Section margin: 12px

**Components**:
- Cards with shadow
- Rounded corners (12px)
- Consistent button styles
- Status badges
- Loading indicators
- Empty states

---

### Screen Layouts

#### Dashboard Layout
```
┌─────────────────────────────┐
│  Header (Welcome, Profile)  │
├─────────────────────────────┤
│  Quick Stats (4 cards)      │
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐   │
│  │   │ │   │ │   │ │   │   │
│  └───┘ └───┘ └───┘ └───┘   │
├─────────────────────────────┤
│  Chart (Weekly Activity)    │
│  ┌───────────────────────┐  │
│  │                       │  │
│  └───────────────────────┘  │
├─────────────────────────────┤
│  Recent Cases (5 items)     │
│  ┌───────────────────────┐  │
│  │ Case Card              │  │
│  └───────────────────────┘  │
│  ┌───────────────────────┐  │
│  │ Case Card              │  │
│  └───────────────────────┘  │
│  ...                         │
├─────────────────────────────┤
│  Upcoming Appointments      │
│  ┌───────────────────────┐  │
│  │ Appointment Card      │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
```

#### Case Detail Layout
```
┌─────────────────────────────┐
│  ← Back  Case #12345    ⋮   │
├─────────────────────────────┤
│  [Scrollable Content]        │
│                              │
│  ┌─ Case Info ────────────┐ │
│  │ Status, Priority, etc. │ │
│  └────────────────────────┘ │
│                              │
│  ┌─ Patient Info ──────────┐ │
│  │ Name, Country, etc.    │ │
│  └────────────────────────┘ │
│                              │
│  ┌─ Documents ─────────────┐ │
│  │ [Doc] [Doc] [Doc]      │ │
│  └────────────────────────┘ │
│                              │
│  ┌─ Medical Opinion ───────┐ │
│  │ [Rich Text Editor]     │ │
│  │ [Treatment Plan]       │ │
│  │ [Submit Button]        │ │
│  └────────────────────────┘ │
│                              │
│  ┌─ Timeline ─────────────┐ │
│  │ Event 1                │ │
│  │ Event 2                │ │
│  └────────────────────────┘ │
└─────────────────────────────┘
```

---

## Technical Requirements

### Performance
- App launch time: < 2 seconds
- Screen transition: < 300ms
- Image loading: Progressive loading with placeholders
- List rendering: Virtualized lists for large datasets
- Offline support: Core features work offline

### Security
- End-to-end encryption for sensitive data
- Biometric authentication
- Screen capture protection
- Secure storage for credentials
- Session timeout
- Certificate pinning for API calls

### Accessibility
- VoiceOver/TalkBack support
- High contrast mode
- Font scaling
- Color-blind friendly design
- Keyboard navigation

### Platform-Specific
- iOS: Face ID, Touch ID, Apple Health integration
- Android: Fingerprint, Android Auto (future)

---

## Implementation Roadmap

### Phase 1: Foundation (Weeks 1-2)
- [ ] Enhanced authentication with biometrics
- [ ] Improved dashboard with metrics
- [ ] Enhanced case detail screen
- [ ] Document viewer integration
- [ ] Basic offline support

### Phase 2: Core Features (Weeks 3-4)

#### 2.1 Rich Text Editor for Opinions
**Status**: Not Implemented  
**Priority**: High  
**Estimated Effort**: 3-4 days

**Implementation Details**:
- **Library**: Use `react-native-pell-rich-editor` or `react-native-quill` for React Native
- **Features Required**:
  - Bold, italic, underline formatting
  - Bullet and numbered lists
  - Headings (H1-H3)
  - Text alignment (left, center, right)
  - Undo/redo functionality
  - Character and word count
  - Auto-save drafts every 30 seconds
  - Preview mode toggle
  - Insert links
  - Insert images (from camera or gallery)
- **Integration Points**:
  - Replace `TextInput` in `apps/mobile-doctor-app/src/app/(tabs)/cases/[id].tsx`
  - Update API to accept HTML content for `clinicalAssessment` and `treatmentPlan`
  - Add draft saving to local storage (AsyncStorage)
- **UI Components**:
  - Toolbar with formatting buttons
  - Editor area with placeholder text
  - Footer with character/word count
  - Preview modal/screen
- **Data Format**: Store as HTML string in database
- **Validation**: 
  - Minimum 50 characters for clinical assessment
  - Maximum 5000 characters per field
  - Required field validation before submission

**Technical Requirements**:
- Package: `react-native-pell-rich-editor` or `react-native-quill`
- State management: Local component state + AsyncStorage for drafts
- API endpoint: `POST /api/doctor/cases/[id]/opinion` (update to accept HTML)

---

#### 2.2 Opinion Templates
**Status**: Not Implemented  
**Priority**: Medium  
**Estimated Effort**: 4-5 days

**Implementation Details**:
- **Database Schema**: Create `MedicalOpinionTemplate` model
  ```prisma
  model MedicalOpinionTemplate {
    id              String   @id @default(cuid())
    doctorId        String?  // Null for system-wide templates
    hospitalId      String?  // Null for doctor-specific templates
    name            String
    description     String?
    category        String   // GENERAL, PRE_SURGERY, POST_TREATMENT, FOLLOW_UP
    specialization  String?  // CARDIOLOGY, ORTHOPEDIC, etc.
    
    // Template content with variables
    clinicalAssessmentTemplate String   // HTML with {{patientName}}, {{treatmentType}}, etc.
    diagnosisTemplate          String?
    treatmentPlanTemplate      String?
    risksAndBenefitsTemplate   String?
    
    // Variables mapping
    variables       String?  // JSON: [{key: "patientName", label: "Patient Name", type: "text"}]
    
    isDefault       Boolean  @default(false)
    isPublic        Boolean  @default(false) // Share with hospital team
    usageCount      Int      @default(0)
    lastUsedAt      DateTime?
    
    createdAt       DateTime @default(now())
    updatedAt       DateTime @updatedAt
    
    @@index([doctorId])
    @@index([hospitalId])
    @@index([category])
    @@index([specialization])
  }
  ```
- **Features**:
  - Template library screen with categories
  - Create/edit templates with rich text editor
  - Variable substitution (patient name, treatment type, date, etc.)
  - Template preview before use
  - Quick apply template to opinion form
  - Template usage analytics
  - Share templates with hospital team
- **Screens**:
  - Template Library (`/templates/opinions`)
  - Template Editor (`/templates/opinions/[id]`)
  - Template Selector (modal in case detail screen)
- **API Endpoints**:
  - `GET /api/doctor/opinion-templates` - List templates
  - `POST /api/doctor/opinion-templates` - Create template
  - `PUT /api/doctor/opinion-templates/[id]` - Update template
  - `DELETE /api/doctor/opinion-templates/[id]` - Delete template
  - `POST /api/doctor/opinion-templates/[id]/apply` - Apply template with variables
- **Variable System**:
  - Predefined variables: `{{patientName}}`, `{{treatmentType}}`, `{{caseReference}}`, `{{date}}`, `{{doctorName}}`
  - Custom variables support
  - Variable preview in editor

**Technical Requirements**:
- Backend: New Prisma model + API routes
- Frontend: Template management screens + integration with opinion form
- Variable parser: Simple regex-based replacement

---

#### 2.3 Enhanced Video Consultation
**Status**: Partially Implemented  
**Priority**: High  
**Estimated Effort**: 3-4 days

**Current State**: Basic WebRTC implementation exists in `apps/mobile-doctor-app/src/app/(tabs)/consultations/[id]/video.tsx`

**Enhancements Required**:
- **Pre-Call Features**:
  - Pre-call device test (camera, microphone, speakers)
  - Network quality check
  - Case notes preview before joining
  - Agenda/notes preparation
  - Patient information quick view
- **During Call Features**:
  - Picture-in-picture mode
  - Screen sharing (already implemented, enhance UI)
  - Document sharing during call
  - Real-time note-taking (persistent)
  - Quick actions menu (mute all, end for all, etc.)
  - Call quality indicator (connection status, bandwidth)
  - Recording controls with consent flow
  - Chat panel (already implemented, enhance)
  - Participant list with roles
- **Post-Call Features**:
  - Consultation summary generation
  - Auto-save notes to case
  - Follow-up appointment scheduling
  - Recording playback (if recorded)
  - Case status update prompt
- **UI Improvements**:
  - Better control layout
  - Gesture controls (swipe to minimize)
  - Accessibility improvements
  - Better error handling and reconnection logic

**Technical Requirements**:
- Enhance existing `useWebRTC` hook in `libs/mobile/shared/src/hooks/useWebRTC.ts`
- Add pre-call test screen
- Integrate with case notes API
- Add consultation summary API endpoint
- Improve error handling and reconnection

---

#### 2.4 Calendar Integration
**Status**: Not Implemented  
**Priority**: Medium  
**Estimated Effort**: 4-5 days

**Implementation Details**:
- **Library**: Use `react-native-calendars` or `@react-native-community/datetimepicker`
- **Features**:
  - Month view with appointment indicators
  - Week view with hourly slots
  - Day view with detailed schedule
  - Color-coded appointment types
  - Tap appointment to view details
  - Swipe between months/weeks
  - Today indicator
  - Available slots highlighting
  - Conflict detection visualization
- **Integration**:
  - Replace or enhance `apps/mobile-doctor-app/src/app/(tabs)/appointments.tsx`
  - Add calendar view toggle (List/Calendar)
  - Sync with existing appointments API
- **UI Components**:
  - Calendar header with month/year selector
  - Appointment dots/badges on dates
  - Time slot grid for day/week view
  - Appointment detail modal
  - Quick add appointment button
- **Data Requirements**:
  - Fetch appointments for visible date range
  - Optimize API to support date range queries
  - Cache appointments locally

**Technical Requirements**:
- Package: `react-native-calendars` (recommended)
- API: Enhance `GET /api/doctor/appointments` to support date range
- State: React Query for appointments data
- Navigation: Toggle between list and calendar views

**Screen Structure**:
```
AppointmentsScreen
├── View Toggle (List | Calendar)
├── Filters (All | Upcoming | Past)
└── CalendarView
    ├── Month View (default)
    ├── Week View
    └── Day View
```

---

#### 2.5 Messages/Communication
**Status**: Not Implemented  
**Priority**: High  
**Estimated Effort**: 5-6 days

**Implementation Details**:
- **Features**:
  - Conversation list (patients, team members)
  - Message thread with read receipts
  - Rich text messages
  - File attachments (images, PDFs, documents)
  - Voice messages
  - Push notifications for new messages
  - Message search
  - Unread message indicators
  - Typing indicators
  - Message status (sending, sent, delivered, read)
- **Screens**:
  - Messages List (`/messages`)
  - Chat Screen (`/messages/[conversationId]`)
  - New Message (`/messages/new`)
- **Database**: Use existing `Message` model from schema
- **API Integration**:
  - `GET /api/doctor/messages` - List conversations
  - `GET /api/doctor/messages/[conversationId]` - Get messages
  - `POST /api/doctor/messages` - Send message
  - `POST /api/doctor/messages/[id]/read` - Mark as read
  - `GET /api/doctor/messages/stream` - Real-time updates (SSE or WebSocket)
- **Real-time Updates**:
  - Use Socket.io for real-time messaging
  - Server-sent events (SSE) as fallback
  - Polling for offline scenarios
- **Security**:
  - End-to-end encryption for sensitive messages
  - Message expiration (optional)
  - Screenshot detection (if possible)
- **UI Components**:
  - Message bubble component
  - Attachment preview
  - Voice message player
  - Input toolbar with attachment options
  - Typing indicator
  - Read receipt indicators

**Technical Requirements**:
- Backend: Create doctor-specific message endpoints
- Frontend: New screens + Socket.io client integration
- State: React Query + Zustand for real-time updates
- Storage: Cache messages locally for offline access

**Screen Structure**:
```
MessagesScreen
├── Conversation List
│   ├── Patient conversations
│   ├── Team conversations
│   └── Unread count badges
└── ChatScreen (when conversation selected)
    ├── Message list (scrollable)
    ├── Input toolbar
    │   ├── Text input
    │   ├── Attachment button
    │   ├── Voice message button
    │   └── Send button
    └── Attachment preview modal
```

### Phase 3: Advanced Features (Weeks 5-6)
- [ ] Document annotation
- [ ] Performance analytics
- [ ] Advanced search and filters
- [ ] Report generation
- [ ] Offline mode enhancements

### Phase 4: Polish & Optimization (Weeks 7-8)
- [ ] UI/UX refinements
- [ ] Performance optimization
- [ ] Accessibility improvements
- [ ] Testing and bug fixes
- [ ] App store preparation

---

## Success Metrics

### User Engagement
- Daily active users
- Cases reviewed per day
- Opinion submission rate
- Video consultation completion rate

### Performance
- App crash rate < 0.1%
- Average session duration
- Feature adoption rate
- User satisfaction score

### Clinical Impact
- Average response time
- Opinion quality metrics
- Patient satisfaction
- Case completion rate

---

## Future Enhancements

### AI-Powered Features
- Clinical decision support
- Automated report summarization
- Smart case prioritization
- Predictive analytics

### Integration
- Electronic Health Records (EHR)
- Medical imaging systems
- Laboratory systems
- Telemedicine platforms

### Advanced Features
- Multi-language support
- Voice commands
- AR/VR for medical imaging
- Blockchain for credential verification

---

## Conclusion

This comprehensive feature plan provides a roadmap for developing a world-class mobile doctor application that empowers medical professionals to efficiently manage cases, provide quality care, and collaborate effectively within the medical tourism ecosystem.

The focus on user experience, security, and clinical workflow optimization ensures the app will be both powerful and intuitive for doctors to use in their daily practice.

---

**Document Owner**: Product Team  
**Review Cycle**: Monthly  
**Next Review**: February 2025
