# Must-Have Features & Detailed Testing Procedures
## AstraVeda Medical Tourism Platform

**Document Version:** 1.0  
**Last Updated:** December 2024

---

## Table of Contents

1. [Core Must-Have Features](#core-must-have-features)
2. [Feature 1: User Authentication & Authorization](#feature-1-user-authentication--authorization)
3. [Feature 2: Patient Registration & Profile Management](#feature-2-patient-registration--profile-management)
4. [Feature 3: Case Creation & Management](#feature-3-case-creation--management)
5. [Feature 4: Quote Management](#feature-4-quote-management)
6. [Feature 5: Document Management](#feature-5-document-management)
7. [Feature 6: Payment Processing](#feature-6-payment-processing)
8. [Feature 7: Messaging & Communication](#feature-7-messaging--communication)
9. [Feature 8: Appointment Booking](#feature-8-appointment-booking)
10. [Feature 9: Admin Dashboard (Basic)](#feature-9-admin-dashboard-basic)
11. [Feature 10: Hospital Portal (Basic)](#feature-10-hospital-portal-basic)
12. [Integration Testing](#integration-testing)
13. [Performance Testing](#performance-testing)
14. [Security Testing](#security-testing)

---

## Core Must-Have Features

These are the **10 essential features** that must work flawlessly for the platform to be functional:

1. **User Authentication & Authorization** - Login, logout, session management, role-based access
2. **Patient Registration & Profile Management** - User signup, profile creation, profile updates
3. **Case Creation & Management** - Treatment plan requests, case tracking, status updates
4. **Quote Management** - Quote creation, sharing, comparison, acceptance/rejection
5. **Document Management** - File upload, storage, viewing, download, versioning
6. **Payment Processing** - Payment gateway integration, invoice generation, payment tracking
7. **Messaging & Communication** - Real-time chat, email notifications, SMS notifications
8. **Appointment Booking** - Schedule appointments, calendar view, reminders
9. **Admin Dashboard (Basic)** - Case overview, patient management, quote management
10. **Hospital Portal (Basic)** - Hospital registration, case assignment, quote creation

---

## Feature 1: User Authentication & Authorization

### Priority: CRITICAL
### Dependencies: Database, NextAuth.js, Email Service

### Test Scenarios

#### TC-AUTH-001: User Registration (Email/Password)
**Objective:** Verify new user can register with email and password

**Preconditions:**
- Database is accessible
- Email service is configured
- User doesn't exist in system

**Test Steps:**
1. Navigate to `/signup`
2. Enter valid email (e.g., `test@example.com`)
3. Enter password (min 8 characters, mix of letters/numbers)
4. Enter confirm password (matching)
5. Enter full name
6. Click "Sign Up" button
7. Check email inbox for verification email
8. Click verification link in email
9. Attempt to login with credentials

**Expected Results:**
- ✅ Registration form displays correctly
- ✅ Form validation works (password strength, email format)
- ✅ User account created in database
- ✅ Verification email sent successfully
- ✅ Email contains valid verification link
- ✅ Clicking link verifies email
- ✅ User can login after verification
- ✅ User role defaults to "PATIENT"
- ✅ Session created on successful login

**Test Data:**
```json
{
  "email": "newuser@test.com",
  "password": "Test1234!",
  "confirmPassword": "Test1234!",
  "name": "Test User"
}
```

**Edge Cases:**
- ❌ Duplicate email registration
- ❌ Weak password (< 8 chars)
- ❌ Password mismatch
- ❌ Invalid email format
- ❌ Expired verification link (24+ hours)
- ❌ Already verified email

**API Endpoints to Test:**
- `POST /api/auth/signup`
- `GET /api/auth/verify-email?token=xxx`
- `POST /api/auth/login`

---

#### TC-AUTH-002: User Login (Email/Password)
**Objective:** Verify existing user can login with correct credentials

**Preconditions:**
- User exists in database
- User email is verified
- User has valid password

**Test Steps:**
1. Navigate to `/login`
2. Enter registered email
3. Enter correct password
4. Click "Login" button
5. Verify redirect to dashboard
6. Check session is created
7. Verify user role is correct

**Expected Results:**
- ✅ Login form displays correctly
- ✅ Successful login redirects to role-specific dashboard
- ✅ Session token created and stored
- ✅ User session persists across page refreshes
- ✅ User can access protected routes
- ✅ User role determines dashboard access

**Test Data:**
```json
{
  "email": "existing@test.com",
  "password": "CorrectPass123!"
}
```

**Edge Cases:**
- ❌ Wrong password
- ❌ Non-existent email
- ❌ Unverified email
- ❌ Empty fields
- ❌ SQL injection attempts
- ❌ XSS attempts in email field

**API Endpoints to Test:**
- `POST /api/auth/login`
- `GET /api/auth/session`

---

#### TC-AUTH-003: Password Reset Flow
**Objective:** Verify user can reset forgotten password

**Preconditions:**
- User exists in database
- Email service is configured

**Test Steps:**
1. Navigate to `/forgot-password`
2. Enter registered email
3. Click "Send Reset Link"
4. Check email for reset link
5. Click reset link
6. Enter new password
7. Confirm new password
8. Submit form
9. Attempt login with new password

**Expected Results:**
- ✅ Reset email sent successfully
- ✅ Reset link contains valid token
- ✅ Reset page loads correctly
- ✅ Password updated in database
- ✅ Old password no longer works
- ✅ New password works for login
- ✅ Reset token expires after use
- ✅ Reset token expires after 1 hour

**Test Data:**
```json
{
  "email": "reset@test.com",
  "newPassword": "NewPass123!",
  "confirmPassword": "NewPass123!"
}
```

**Edge Cases:**
- ❌ Invalid/expired reset token
- ❌ Password mismatch
- ❌ Weak new password
- ❌ Non-existent email
- ❌ Token used twice

**API Endpoints to Test:**
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

---

#### TC-AUTH-004: Role-Based Access Control (RBAC)
**Objective:** Verify users can only access routes/permissions for their role

**Preconditions:**
- Multiple users with different roles exist:
  - SUPER_ADMIN
  - STAFF
  - PATIENT
  - HOSPITAL

**Test Steps:**
1. Login as PATIENT
2. Attempt to access `/admin` routes
3. Attempt to access `/hospital` routes
4. Verify access to `/patient` routes
5. Login as STAFF
6. Verify access to `/admin` routes
7. Verify no access to SUPER_ADMIN only routes
8. Login as SUPER_ADMIN
9. Verify access to all routes

**Expected Results:**
- ✅ PATIENT can access `/patient/*` routes
- ✅ PATIENT cannot access `/admin/*` routes (403/redirect)
- ✅ PATIENT cannot access `/hospital/*` routes
- ✅ STAFF can access `/admin/*` routes (except SUPER_ADMIN only)
- ✅ SUPER_ADMIN can access all routes
- ✅ Unauthorized access attempts logged
- ✅ Proper error messages displayed

**Test Data:**
```json
{
  "patient": { "email": "patient@test.com", "role": "PATIENT" },
  "staff": { "email": "staff@test.com", "role": "STAFF" },
  "admin": { "email": "admin@test.com", "role": "SUPER_ADMIN" }
}
```

**Edge Cases:**
- ❌ Direct URL access without login
- ❌ Session expired during navigation
- ❌ Role changed while session active
- ❌ Malformed role values

**API Endpoints to Test:**
- All protected API routes with role checks
- Middleware authentication checks

---

#### TC-AUTH-005: Session Management
**Objective:** Verify session creation, persistence, and expiration

**Preconditions:**
- User exists and can login

**Test Steps:**
1. Login successfully
2. Verify session token in cookies
3. Refresh page multiple times
4. Wait for session expiry (default 30 days)
5. Attempt to access protected route after expiry
6. Verify logout clears session

**Expected Results:**
- ✅ Session token stored securely (httpOnly cookie)
- ✅ Session persists across page refreshes
- ✅ Session expires after configured time
- ✅ Expired session redirects to login
- ✅ Logout clears session and cookies
- ✅ Multiple devices can have separate sessions

**Edge Cases:**
- ❌ Session hijacking attempts
- ❌ Concurrent logins from multiple devices
- ❌ Session timeout during active use
- ❌ Cookie manipulation attempts

**API Endpoints to Test:**
- `POST /api/auth/logout`
- `GET /api/auth/session`
- Session middleware

---

## Feature 2: Patient Registration & Profile Management

### Priority: CRITICAL
### Dependencies: Authentication, Database

### Test Scenarios

#### TC-PROF-001: Patient Profile Creation
**Objective:** Verify patient profile is created after registration

**Preconditions:**
- User registered and logged in
- User role is PATIENT

**Test Steps:**
1. Login as new patient
2. Navigate to profile completion page
3. Fill required fields:
   - Age
   - Gender
   - Phone number
   - Country
   - City
   - Address
4. Submit form
5. Verify profile saved in database
6. Verify profile displayed correctly

**Expected Results:**
- ✅ Profile form displays correctly
- ✅ Required field validation works
- ✅ Profile saved to Patient table
- ✅ Profile linked to User record
- ✅ Profile data displayed in dashboard
- ✅ Profile completion status updated

**Test Data:**
```json
{
  "age": 35,
  "gender": "Male",
  "phone": "+1234567890",
  "country": "USA",
  "city": "New York",
  "address": "123 Main St"
}
```

**Edge Cases:**
- ❌ Invalid phone number format
- ❌ Negative age
- ❌ Age > 150
- ❌ Special characters in name
- ❌ Very long text fields
- ❌ Missing required fields

**API Endpoints to Test:**
- `POST /api/patient/profile`
- `GET /api/patient/profile`
- `PUT /api/patient/profile`

---

#### TC-PROF-002: Profile Update
**Objective:** Verify patient can update their profile information

**Preconditions:**
- Patient profile exists
- User is logged in

**Test Steps:**
1. Navigate to profile settings
2. Update phone number
3. Update address
4. Save changes
5. Verify changes saved
6. Refresh page
7. Verify changes persist

**Expected Results:**
- ✅ Profile update form loads existing data
- ✅ Changes saved successfully
- ✅ Database updated correctly
- ✅ UpdatedAt timestamp changes
- ✅ Changes visible immediately
- ✅ Changes persist after refresh

**Test Data:**
```json
{
  "phone": "+9876543210",
  "address": "456 New St",
  "city": "Los Angeles"
}
```

**Edge Cases:**
- ❌ Invalid data format
- ❌ Concurrent updates
- ❌ Unauthorized update attempts
- ❌ SQL injection in fields

**API Endpoints to Test:**
- `PUT /api/patient/profile`
- `PATCH /api/patient/profile`

---

#### TC-PROF-003: Medical History Management
**Objective:** Verify patient can add/update medical history

**Preconditions:**
- Patient profile exists
- User is logged in

**Test Steps:**
1. Navigate to medical history section
2. Add existing conditions
3. Add medications
4. Add allergies
5. Save medical history
6. Verify data stored as JSON
7. Verify data displayed correctly

**Expected Results:**
- ✅ Medical history form displays
- ✅ Multiple conditions can be added
- ✅ Data stored in JSON format
- ✅ Data retrievable and parseable
- ✅ Medical history displayed in case forms
- ✅ Data validation works

**Test Data:**
```json
{
  "existingConditions": ["Diabetes", "Hypertension"],
  "medications": "Metformin 500mg twice daily",
  "allergies": "Penicillin"
}
```

**Edge Cases:**
- ❌ Empty medical history
- ❌ Very long text entries
- ❌ Special characters
- ❌ Invalid JSON structure
- ❌ Missing required fields

**API Endpoints to Test:**
- `POST /api/patient/medical-history`
- `GET /api/patient/medical-history`

---

## Feature 3: Case Creation & Management

### Priority: CRITICAL
### Dependencies: Patient Profile, Database

### Test Scenarios

#### TC-CASE-001: Treatment Plan Request (Public Form)
**Objective:** Verify public users can submit treatment plan requests

**Preconditions:**
- Public website accessible
- Form accessible at `/get-treatment-plan`
- Email service configured

**Test Steps:**
1. Navigate to `/get-treatment-plan`
2. Complete Step 1: Personal Information
   - Full name
   - Email
   - Phone/WhatsApp
   - Country
   - City
   - Age
   - Gender
3. Complete Step 2: Treatment Details
   - Treatment type
   - Destination preference
   - Timeline
4. Complete Step 3: Medical History
   - Existing conditions
   - Medications
   - Allergies
5. Complete Step 4: Documents (optional)
   - Upload medical documents
6. Submit form
7. Verify case created in database
8. Verify email notification sent
9. Verify redirect to thank you page

**Expected Results:**
- ✅ Multi-step form displays correctly
- ✅ Form validation works at each step
- ✅ Progress indicator shows current step
- ✅ Can navigate back to previous steps
- ✅ Case created with status "NEW"
- ✅ Patient profile created/updated
- ✅ Email notification sent to admin
- ✅ Confirmation email sent to patient
- ✅ Thank you page displays

**Test Data:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "whatsapp": "+1234567890",
  "country": "USA",
  "city": "New York",
  "age": "45",
  "gender": "Male",
  "treatmentType": "Cardiac Surgery",
  "destinationCity": "Bangalore",
  "timeline": "Within 3 months",
  "existingConditions": ["Hypertension"],
  "medications": "Aspirin 75mg",
  "allergies": "None"
}
```

**Edge Cases:**
- ❌ Incomplete form submission
- ❌ Invalid email format
- ❌ Invalid phone format
- ❌ File upload size limits
- ❌ Invalid file types
- ❌ Duplicate submission
- ❌ Network failure during submission

**API Endpoints to Test:**
- `POST /api/treatment-recommendations`
- `POST /api/patient/cases` (if logged in)

---

#### TC-CASE-002: Case Listing (Patient View)
**Objective:** Verify patients can view their cases

**Preconditions:**
- Patient logged in
- Patient has at least one case

**Test Steps:**
1. Login as patient
2. Navigate to `/patient/cases`
3. Verify cases list displays
4. Verify case status shown
5. Verify case creation date shown
6. Click on a case
7. Verify case detail page loads

**Expected Results:**
- ✅ Cases list displays correctly
- ✅ Only patient's own cases shown
- ✅ Case status badges display correctly
- ✅ Cases sorted by creation date (newest first)
- ✅ Empty state shown if no cases
- ✅ Case detail page accessible
- ✅ Pagination works if many cases

**Test Data:**
- Multiple cases with different statuses:
  - NEW
  - QUOTE_SHARED
  - IN_PROGRESS
  - CLOSED

**Edge Cases:**
- ❌ No cases exist
- ❌ Very large number of cases
- ❌ Cases with missing data
- ❌ Unauthorized access attempts

**API Endpoints to Test:**
- `GET /api/patient/cases`
- `GET /api/patient/cases/[id]`

---

#### TC-CASE-003: Case Status Updates
**Objective:** Verify case status updates correctly through workflow

**Preconditions:**
- Case exists with status "NEW"
- Admin/Staff user logged in

**Test Steps:**
1. Login as admin/staff
2. Navigate to case detail page
3. Change status from "NEW" to "QUOTE_SHARED"
4. Save changes
5. Verify status updated in database
6. Verify case history entry created
7. Login as patient
8. Verify updated status visible to patient
9. Verify notification sent to patient

**Expected Results:**
- ✅ Status dropdown displays available statuses
- ✅ Status update saves successfully
- ✅ Case history entry created
- ✅ UpdatedAt timestamp changes
- ✅ Patient sees updated status
- ✅ Email notification sent
- ✅ Status change logged in audit log

**Test Data:**
```json
{
  "caseId": "case123",
  "newStatus": "QUOTE_SHARED",
  "previousStatus": "NEW"
}
```

**Edge Cases:**
- ❌ Invalid status transition
- ❌ Concurrent status updates
- ❌ Missing required fields for status
- ❌ Unauthorized status change

**API Endpoints to Test:**
- `PATCH /api/admin/cases/[id]`
- `PUT /api/admin/cases/[id]/status`

---

#### TC-CASE-004: Case Assignment
**Objective:** Verify cases can be assigned to staff members

**Preconditions:**
- Case exists
- Staff members exist
- Admin logged in

**Test Steps:**
1. Login as admin
2. Navigate to case detail page
3. Click "Assign Case"
4. Select staff member from dropdown
5. Save assignment
6. Verify case assignedToId updated
7. Login as assigned staff
8. Verify case appears in their assigned cases
9. Verify notification sent to staff

**Expected Results:**
- ✅ Assignment dropdown shows available staff
- ✅ Assignment saves successfully
- ✅ Case linked to staff member
- ✅ Assigned staff can see case
- ✅ Email notification sent to staff
- ✅ Assignment logged in history

**Test Data:**
```json
{
  "caseId": "case123",
  "assignedToId": "staff456"
}
```

**Edge Cases:**
- ❌ Assigning to non-existent staff
- ❌ Assigning to inactive staff
- ❌ Reassigning to different staff
- ❌ Unassigning case

**API Endpoints to Test:**
- `POST /api/admin/cases/[id]/assign`
- `DELETE /api/admin/cases/[id]/assign`

---

## Feature 4: Quote Management

### Priority: CRITICAL
### Dependencies: Cases, Hospitals, Database

### Test Scenarios

#### TC-QUOTE-001: Quote Creation (Hospital)
**Objective:** Verify hospitals can create quotes for cases

**Preconditions:**
- Hospital user logged in
- Case exists and assigned to hospital
- Hospital has treatment packages configured

**Test Steps:**
1. Login as hospital user
2. Navigate to assigned case
3. Click "Create Quote"
4. Fill quote details:
   - Procedure name
   - Cost range (min/max)
   - Currency
   - Hospital stay days
   - Total stay days
   - Room type
   - Inclusions (array)
   - Exclusions (array)
   - Notes
5. Save quote
6. Verify quote created
7. Verify quote linked to case
8. Verify quote status is "PENDING"

**Expected Results:**
- ✅ Quote creation form displays
- ✅ All required fields validated
- ✅ Quote saved to database
- ✅ Quote linked to case
- ✅ Quote status set to "PENDING"
- ✅ Hospital can see their quote
- ✅ Patient notified of new quote

**Test Data:**
```json
{
  "caseId": "case123",
  "procedureName": "Cardiac Bypass Surgery",
  "costMin": 500000,
  "costMax": 750000,
  "currency": "INR",
  "hospitalStayDays": 7,
  "totalStayDays": 14,
  "roomType": "Private Room",
  "inclusions": ["Surgery", "Hospital stay", "Medications"],
  "exclusions": ["Travel", "Accommodation"],
  "notes": "Includes post-operative care"
}
```

**Edge Cases:**
- ❌ Cost max < cost min
- ❌ Negative costs
- ❌ Invalid currency
- ❌ Missing required fields
- ❌ Very long text fields
- ❌ Special characters in fields

**API Endpoints to Test:**
- `POST /api/hospital/quotes`
- `GET /api/hospital/quotes`

---

#### TC-QUOTE-002: Quote Comparison (Patient)
**Objective:** Verify patients can compare multiple quotes

**Preconditions:**
- Patient logged in
- Case has multiple quotes (2-3)
- Quotes have different statuses

**Test Steps:**
1. Login as patient
2. Navigate to case detail page
3. Click "Compare Quotes"
4. Verify comparison view displays
5. Verify all quotes shown side-by-side
6. Verify key differences highlighted
7. Select preferred quote
8. Verify selection saved

**Expected Results:**
- ✅ Comparison view displays correctly
- ✅ All quotes for case shown
- ✅ Key metrics compared (cost, stay, inclusions)
- ✅ Visual comparison aids (highlighting)
- ✅ Patient can select preferred quote
- ✅ Selection saved to database
- ✅ Hospital notified of selection

**Test Data:**
- 3 quotes with varying:
  - Costs
  - Stay durations
  - Inclusions/exclusions
  - Hospital names

**Edge Cases:**
- ❌ Only one quote exists
- ❌ No quotes exist
- ❌ Quotes with missing data
- ❌ Very long quote details

**API Endpoints to Test:**
- `GET /api/patient/quotes/compare?caseId=xxx`
- `POST /api/patient/quotes/[id]/select`

---

#### TC-QUOTE-003: Quote Acceptance/Rejection
**Objective:** Verify patients can accept or reject quotes

**Preconditions:**
- Patient logged in
- Quote exists with status "PENDING"

**Test Steps:**
1. Login as patient
2. Navigate to quote detail page
3. Click "Accept Quote"
4. Confirm acceptance
5. Verify quote status updated to "ACCEPTED"
6. Verify case status updated
7. Verify notification sent to hospital
8. Test rejection flow similarly

**Expected Results:**
- ✅ Accept button visible for pending quotes
- ✅ Confirmation dialog appears
- ✅ Quote status updated correctly
- ✅ Case status updated appropriately
- ✅ Email notification sent to hospital
- ✅ Rejection reason can be provided
- ✅ Rejected quotes remain visible

**Test Data:**
```json
{
  "quoteId": "quote123",
  "action": "ACCEPT",
  "reason": null
}
```

**Edge Cases:**
- ❌ Accepting already accepted quote
- ❌ Accepting expired quote
- ❌ Rejecting without reason
- ❌ Concurrent accept/reject attempts

**API Endpoints to Test:**
- `POST /api/patient/quotes/[id]/accept`
- `POST /api/patient/quotes/[id]/reject`

---

#### TC-QUOTE-004: Quote PDF Generation
**Objective:** Verify quotes can be downloaded as PDF

**Preconditions:**
- Quote exists
- PDF generation library configured

**Test Steps:**
1. Navigate to quote detail page
2. Click "Download PDF"
3. Verify PDF downloads
4. Open PDF
5. Verify PDF contains:
   - Hospital name
   - Procedure name
   - Cost breakdown
   - Inclusions/exclusions
   - Terms and conditions
   - Quote validity date

**Expected Results:**
- ✅ PDF download button works
- ✅ PDF file downloads successfully
- ✅ PDF contains all quote details
- ✅ PDF formatting is correct
- ✅ PDF is readable
- ✅ File name is descriptive

**Edge Cases:**
- ❌ Quote with missing data
- ❌ Very long quote details
- ❌ Special characters in data
- ❌ PDF generation failure

**API Endpoints to Test:**
- `GET /api/patient/quotes/[id]/pdf`
- `GET /api/hospital/quotes/[id]/pdf`

---

## Feature 5: Document Management

### Priority: CRITICAL
### Dependencies: Storage Service, Cases

### Test Scenarios

#### TC-DOC-001: Document Upload
**Objective:** Verify users can upload documents

**Preconditions:**
- User logged in
- Case exists
- Storage service configured
- File size limits configured

**Test Steps:**
1. Navigate to case detail page
2. Click "Upload Document"
3. Select file (PDF, JPG, PNG)
4. Enter document name
5. Select document category
6. Click "Upload"
7. Verify upload progress shown
8. Verify document appears in list
9. Verify document stored in storage
10. Verify document metadata saved

**Expected Results:**
- ✅ Upload form displays correctly
- ✅ File picker works
- ✅ File type validation works
- ✅ File size validation works (max 10MB)
- ✅ Upload progress indicator shows
- ✅ Document uploaded successfully
- ✅ Document URL generated
- ✅ Document metadata saved
- ✅ Document appears in list immediately
- ✅ Success message displayed

**Test Data:**
```json
{
  "caseId": "case123",
  "file": "medical-report.pdf",
  "name": "Medical Report",
  "category": "MEDICAL_RECORDS",
  "size": 2048576,
  "type": "application/pdf"
}
```

**Edge Cases:**
- ❌ File too large (>10MB)
- ❌ Invalid file type
- ❌ Empty file
- ❌ Corrupted file
- ❌ Network failure during upload
- ❌ Duplicate file name
- ❌ Very long file name
- ❌ Special characters in file name

**API Endpoints to Test:**
- `POST /api/patient/cases/[id]/documents`
- `POST /api/documents/upload`

---

#### TC-DOC-002: Document Viewing
**Objective:** Verify users can view uploaded documents

**Preconditions:**
- Document exists
- User has access to case

**Test Steps:**
1. Navigate to document list
2. Click on document name
3. Verify document preview opens
4. Verify document displays correctly
5. Test different file types (PDF, images)
6. Verify download button works
7. Verify close button works

**Expected Results:**
- ✅ Document list displays correctly
- ✅ Clicking document opens preview
- ✅ PDF documents display in viewer
- ✅ Images display correctly
- ✅ Download button works
- ✅ Close button closes preview
- ✅ Document URL is secure
- ✅ Unauthorized users cannot access

**Test Data:**
- PDF document
- JPG image
- PNG image

**Edge Cases:**
- ❌ Document doesn't exist
- ❌ Document deleted from storage
- ❌ Corrupted document
- ❌ Very large document
- ❌ Unauthorized access attempt

**API Endpoints to Test:**
- `GET /api/patient/cases/[id]/documents`
- `GET /api/documents/[id]`
- `GET /api/documents/[id]/download`

---

#### TC-DOC-003: Document Versioning
**Objective:** Verify document versioning works correctly

**Preconditions:**
- Document exists
- User has permission to upload

**Test Steps:**
1. Upload initial document version 1
2. Upload new version of same document
3. Verify version 2 created
4. Verify version history shows both versions
5. Verify latest version is marked
6. Download version 1
7. Download version 2
8. Verify both versions downloadable

**Expected Results:**
- ✅ New version creates new record
- ✅ Version number increments
- ✅ Previous versions preserved
- ✅ Version history displays correctly
- ✅ Latest version marked
- ✅ All versions downloadable
- ✅ Version metadata saved (uploaded by, date)

**Test Data:**
```json
{
  "documentId": "doc123",
  "version": 1,
  "newVersion": 2
}
```

**Edge Cases:**
- ❌ Uploading same file twice
- ❌ Multiple concurrent uploads
- ❌ Version number overflow
- ❌ Deleting latest version

**API Endpoints to Test:**
- `POST /api/documents/[id]/version`
- `GET /api/documents/[id]/versions`

---

#### TC-DOC-004: Document Expiry Tracking
**Objective:** Verify document expiry dates are tracked

**Preconditions:**
- Document exists
- Expiry date can be set

**Test Steps:**
1. Upload document with expiry date
2. Verify expiry date saved
3. Run expiry check job
4. Verify expired documents flagged
5. Verify notifications sent for expiring documents
6. Verify expired documents marked in UI

**Expected Results:**
- ✅ Expiry date can be set during upload
- ✅ Expiry date saved correctly
- ✅ Expiry check runs automatically
- ✅ Expiring documents flagged (30 days before)
- ✅ Expired documents flagged
- ✅ Email notifications sent
- ✅ Expired documents visible in UI

**Test Data:**
```json
{
  "documentId": "doc123",
  "expiryDate": "2024-12-31",
  "currentDate": "2024-12-01"
}
```

**Edge Cases:**
- ❌ Expiry date in past
- ❌ Expiry date very far in future
- ❌ Missing expiry date
- ❌ Invalid date format

**API Endpoints to Test:**
- `POST /api/documents/expiry-check`
- `GET /api/documents/expiring`

---

## Feature 6: Payment Processing

### Priority: CRITICAL
### Dependencies: Payment Gateway (Razorpay), Cases, Quotes

### Test Scenarios

#### TC-PAY-001: Payment Gateway Integration
**Objective:** Verify payment gateway integration works

**Preconditions:**
- Razorpay configured
- API keys set in environment
- Case with accepted quote exists

**Test Steps:**
1. Navigate to payment page
2. Enter payment amount
3. Click "Pay Now"
4. Verify Razorpay checkout opens
5. Complete payment in test mode
6. Verify payment callback received
7. Verify payment status updated
8. Verify invoice generated
9. Verify notification sent

**Expected Results:**
- ✅ Payment page displays correctly
- ✅ Amount pre-filled from quote
- ✅ Razorpay checkout opens
- ✅ Payment form displays
- ✅ Test payment succeeds
- ✅ Payment webhook received
- ✅ Payment status updated to "SUCCESS"
- ✅ Payment record created
- ✅ Invoice generated automatically
- ✅ Email notification sent

**Test Data:**
```json
{
  "caseId": "case123",
  "quoteId": "quote123",
  "amount": 500000,
  "currency": "INR",
  "paymentMethod": "card"
}
```

**Edge Cases:**
- ❌ Payment failure
- ❌ Payment cancellation
- ❌ Duplicate payment
- ❌ Payment amount mismatch
- ❌ Webhook timeout
- ❌ Invalid webhook signature
- ❌ Network failure during payment

**API Endpoints to Test:**
- `POST /api/payments/create`
- `POST /api/webhooks/razorpay`
- `GET /api/payments/[id]`

---

#### TC-PAY-002: Invoice Generation
**Objective:** Verify invoices are generated correctly

**Preconditions:**
- Payment completed successfully
- Invoice template exists

**Test Steps:**
1. Complete payment
2. Verify invoice generated automatically
3. Download invoice PDF
4. Verify invoice contains:
   - Invoice number
   - Date
   - Patient details
   - Hospital details
   - Service description
   - Amount paid
   - Payment method
   - Tax details (if applicable)
5. Verify invoice number is unique
6. Verify invoice stored in database

**Expected Results:**
- ✅ Invoice generated after payment
- ✅ Invoice number is unique
- ✅ Invoice PDF downloads correctly
- ✅ All required details present
- ✅ Formatting is professional
- ✅ Invoice stored in database
- ✅ Invoice accessible from payment history

**Test Data:**
```json
{
  "paymentId": "pay123",
  "invoiceNumber": "INV-2024-001",
  "amount": 500000,
  "tax": 90000,
  "total": 590000
}
```

**Edge Cases:**
- ❌ Payment without quote
- ❌ Missing patient details
- ❌ Missing hospital details
- ❌ PDF generation failure
- ❌ Duplicate invoice numbers

**API Endpoints to Test:**
- `GET /api/payments/[id]/invoice`
- `POST /api/payments/[id]/generate-invoice`

---

#### TC-PAY-003: Payment History
**Objective:** Verify payment history displays correctly

**Preconditions:**
- Patient logged in
- Multiple payments exist

**Test Steps:**
1. Login as patient
2. Navigate to payment history
3. Verify all payments listed
4. Verify payment status shown
5. Verify payment amount shown
6. Verify payment date shown
7. Click on payment
8. Verify payment details page
9. Download invoice

**Expected Results:**
- ✅ Payment history list displays
- ✅ All payments for patient shown
- ✅ Payments sorted by date (newest first)
- ✅ Payment status badges correct
- ✅ Payment details page accessible
- ✅ Invoice downloadable
- ✅ Empty state if no payments

**Test Data:**
- Multiple payments with different:
  - Statuses (SUCCESS, FAILED, PENDING)
  - Amounts
  - Dates

**Edge Cases:**
- ❌ No payments exist
- ❌ Very large number of payments
- ❌ Payments with missing data
- ❌ Unauthorized access

**API Endpoints to Test:**
- `GET /api/patient/payments`
- `GET /api/patient/payments/[id]`

---

## Feature 7: Messaging & Communication

### Priority: HIGH
### Dependencies: WebSocket, Email Service, SMS Service

### Test Scenarios

#### TC-MSG-001: Real-Time Chat
**Objective:** Verify real-time chat works between patient and staff

**Preconditions:**
- Patient logged in
- Staff logged in
- Case exists
- WebSocket server running

**Test Steps:**
1. Login as patient
2. Open chat widget
3. Send message to staff
4. Login as staff in different browser/device
5. Verify message appears in real-time
6. Staff replies to message
7. Verify reply appears in patient chat
8. Send file attachment
9. Verify file uploads and displays
10. Test typing indicators

**Expected Results:**
- ✅ Chat widget opens correctly
- ✅ Messages send successfully
- ✅ Messages appear in real-time (<1 second)
- ✅ Message delivery status shown
- ✅ File attachments work
- ✅ Typing indicators work
- ✅ Chat history loads correctly
- ✅ Unread message count updates
- ✅ Notifications work

**Test Data:**
```json
{
  "senderId": "patient123",
  "receiverId": "staff456",
  "caseId": "case123",
  "message": "Hello, I have a question",
  "timestamp": "2024-12-01T10:00:00Z"
}
```

**Edge Cases:**
- ❌ Network disconnection
- ❌ Very long messages
- ❌ Special characters in messages
- ❌ Large file attachments
- ❌ Concurrent messages
- ❌ WebSocket connection failure

**API Endpoints to Test:**
- WebSocket connection
- `POST /api/chat/messages`
- `GET /api/chat/messages`

---

#### TC-MSG-002: Email Notifications
**Objective:** Verify email notifications are sent correctly

**Preconditions:**
- Email service configured (Resend/Nodemailer)
- User has valid email

**Test Steps:**
1. Trigger various events:
   - Case created
   - Quote shared
   - Payment received
   - Appointment scheduled
2. Verify emails sent
3. Check email inbox
4. Verify email content correct
5. Verify email links work
6. Verify email formatting

**Expected Results:**
- ✅ Emails sent for all configured events
- ✅ Email content is correct
- ✅ Email formatting is professional
- ✅ Links in emails work
- ✅ Email delivered successfully
- ✅ Email not marked as spam
- ✅ Unsubscribe option available

**Test Data:**
```json
{
  "event": "QUOTE_SHARED",
  "recipient": "patient@example.com",
  "template": "quote-shared",
  "variables": {
    "patientName": "John Doe",
    "quoteAmount": "₹5,00,000"
  }
}
```

**Edge Cases:**
- ❌ Invalid email address
- ❌ Email service down
- ❌ Email bounce
- ❌ Email marked as spam
- ❌ Very long email content
- ❌ Missing template variables

**API Endpoints to Test:**
- `POST /api/notifications/email`
- Email service integration

---

#### TC-MSG-003: SMS Notifications
**Objective:** Verify SMS notifications are sent correctly

**Preconditions:**
- SMS service configured (Twilio)
- User has valid phone number

**Test Steps:**
1. Trigger SMS events:
   - Appointment reminder
   - Payment reminder
   - Important updates
2. Verify SMS sent
3. Check phone for SMS
4. Verify SMS content correct
5. Verify SMS links work (if applicable)

**Expected Results:**
- ✅ SMS sent for configured events
- ✅ SMS content is concise
- ✅ SMS delivered successfully
- ✅ Links in SMS work
- ✅ SMS not marked as spam
- ✅ Opt-out option available

**Test Data:**
```json
{
  "event": "APPOINTMENT_REMINDER",
  "phone": "+1234567890",
  "message": "Reminder: Your appointment is tomorrow at 10 AM"
}
```

**Edge Cases:**
- ❌ Invalid phone number
- ❌ SMS service down
- ❌ SMS delivery failure
- ❌ Very long message
- ❌ International phone numbers

**API Endpoints to Test:**
- `POST /api/notifications/sms`
- SMS service integration

---

## Feature 8: Appointment Booking

### Priority: HIGH
### Dependencies: Calendar, Cases, Video Call Service

### Test Scenarios

#### TC-APT-001: Appointment Creation
**Objective:** Verify appointments can be created

**Preconditions:**
- Patient logged in
- Case exists
- Staff/Doctor available

**Test Steps:**
1. Navigate to appointments page
2. Click "Book Appointment"
3. Select case
4. Select appointment type (In-person/Teleconsult)
5. Select date from calendar
6. Select available time slot
7. Enter description (optional)
8. Submit appointment
9. Verify appointment created
10. Verify calendar updated
11. Verify notification sent

**Expected Results:**
- ✅ Appointment form displays
- ✅ Calendar shows available slots
- ✅ Date selection works
- ✅ Time slot selection works
- ✅ Appointment saved successfully
- ✅ Appointment appears in calendar
- ✅ Email/SMS notification sent
- ✅ Video link generated (if teleconsult)

**Test Data:**
```json
{
  "caseId": "case123",
  "type": "TELECONSULT",
  "date": "2024-12-15",
  "time": "10:00",
  "duration": 30,
  "description": "Follow-up consultation"
}
```

**Edge Cases:**
- ❌ Past date selection
- ❌ Unavailable time slot
- ❌ Overlapping appointments
- ❌ Missing required fields
- ❌ Invalid date format
- ❌ Very long description

**API Endpoints to Test:**
- `POST /api/patient/appointments`
- `GET /api/patient/appointments/available-slots`

---

#### TC-APT-002: Appointment Rescheduling
**Objective:** Verify appointments can be rescheduled

**Preconditions:**
- Appointment exists
- Patient logged in

**Test Steps:**
1. Navigate to appointment detail
2. Click "Reschedule"
3. Select new date
4. Select new time slot
5. Confirm rescheduling
6. Verify appointment updated
7. Verify old slot freed
8. Verify notification sent

**Expected Results:**
- ✅ Reschedule button visible
- ✅ New date/time selection works
- ✅ Appointment updated successfully
- ✅ Old slot becomes available
- ✅ New slot marked as booked
- ✅ Email notification sent
- ✅ Calendar updated

**Test Data:**
```json
{
  "appointmentId": "apt123",
  "newDate": "2024-12-20",
  "newTime": "14:00"
}
```

**Edge Cases:**
- ❌ Rescheduling to past
- ❌ Rescheduling to unavailable slot
- ❌ Rescheduling already completed appointment
- ❌ Multiple reschedules

**API Endpoints to Test:**
- `POST /api/patient/appointments/[id]/reschedule`
- `PUT /api/patient/appointments/[id]`

---

#### TC-APT-003: Appointment Cancellation
**Objective:** Verify appointments can be cancelled

**Preconditions:**
- Appointment exists
- Patient logged in

**Test Steps:**
1. Navigate to appointment detail
2. Click "Cancel Appointment"
3. Enter cancellation reason
4. Confirm cancellation
5. Verify appointment status updated
6. Verify slot freed
7. Verify notification sent
8. Verify cancellation logged

**Expected Results:**
- ✅ Cancel button visible
- ✅ Cancellation reason can be entered
- ✅ Appointment status updated to "CANCELLED"
- ✅ Time slot freed
- ✅ Email notification sent
- ✅ Cancellation logged
- ✅ Refund processed (if paid)

**Test Data:**
```json
{
  "appointmentId": "apt123",
  "reason": "Schedule conflict",
  "cancelledBy": "patient123"
}
```

**Edge Cases:**
- ❌ Cancelling past appointment
- ❌ Cancelling already cancelled appointment
- ❌ Cancelling without reason
- ❌ Last-minute cancellation

**API Endpoints to Test:**
- `POST /api/patient/appointments/[id]/cancel`
- `DELETE /api/patient/appointments/[id]`

---

#### TC-APT-004: Appointment Reminders
**Objective:** Verify appointment reminders are sent

**Preconditions:**
- Appointment exists
- Reminder service configured

**Test Steps:**
1. Create appointment for tomorrow
2. Wait for reminder job to run (24h before)
3. Verify email reminder sent
4. Verify SMS reminder sent (if configured)
5. Create appointment for 1 hour from now
6. Wait for reminder job to run (1h before)
7. Verify reminder sent

**Expected Results:**
- ✅ 24-hour reminder sent correctly
- ✅ 1-hour reminder sent correctly
- ✅ Reminder contains appointment details
- ✅ Reminder contains video link (if teleconsult)
- ✅ Reminder sent to correct recipient
- ✅ Reminder not sent if already sent
- ✅ Reminder logged

**Test Data:**
```json
{
  "appointmentId": "apt123",
  "reminderType": "24h",
  "appointmentDate": "2024-12-15T10:00:00Z",
  "currentDate": "2024-12-14T10:00:00Z"
}
```

**Edge Cases:**
- ❌ Appointment cancelled before reminder
- ❌ Multiple reminders for same appointment
- ❌ Reminder for past appointment
- ❌ Email/SMS service failure

**API Endpoints to Test:**
- `POST /api/appointments/reminders`
- Scheduled job execution

---

## Feature 9: Admin Dashboard (Basic)

### Priority: HIGH
### Dependencies: Cases, Patients, Quotes, Analytics

### Test Scenarios

#### TC-ADMIN-001: Dashboard Overview
**Objective:** Verify admin dashboard displays key metrics

**Preconditions:**
- Admin logged in
- Data exists in system

**Test Steps:**
1. Login as admin
2. Navigate to `/admin`
3. Verify dashboard loads
4. Verify KPI cards display:
   - Total cases
   - Active cases
   - Pending quotes
   - Total revenue
5. Verify charts display:
   - Cases by status
   - Revenue trend
   - Treatment popularity
6. Verify recent activity feed
7. Verify quick actions available

**Expected Results:**
- ✅ Dashboard loads quickly (<3 seconds)
- ✅ All KPI cards display correct data
- ✅ Charts render correctly
- ✅ Data is accurate
- ✅ Recent activity shows latest items
- ✅ Quick actions work
- ✅ Responsive design works

**Test Data:**
- Multiple cases with different statuses
- Multiple quotes
- Payment records
- Activity logs

**Edge Cases:**
- ❌ No data exists
- ❌ Very large datasets
- ❌ Slow database queries
- ❌ Missing data

**API Endpoints to Test:**
- `GET /api/admin/dashboard`
- `GET /api/admin/analytics`

---

#### TC-ADMIN-002: Case Management (Admin)
**Objective:** Verify admin can manage cases

**Preconditions:**
- Admin logged in
- Cases exist

**Test Steps:**
1. Navigate to `/admin/cases`
2. Verify cases list displays
3. Verify filters work (status, date, patient)
4. Search for specific case
5. Click on case
6. Verify case detail page
7. Update case status
8. Assign case to staff
9. Add internal notes
10. Verify changes saved

**Expected Results:**
- ✅ Cases list displays correctly
- ✅ Filters work correctly
- ✅ Search works
- ✅ Case detail page loads
- ✅ Status update works
- ✅ Assignment works
- ✅ Notes saved
- ✅ Changes reflected immediately

**Test Data:**
- Multiple cases
- Staff members
- Different statuses

**Edge Cases:**
- ❌ No cases exist
- ❌ Very large case list
- ❌ Invalid filter values
- ❌ Concurrent updates

**API Endpoints to Test:**
- `GET /api/admin/cases`
- `GET /api/admin/cases/[id]`
- `PATCH /api/admin/cases/[id]`

---

#### TC-ADMIN-003: Patient Management
**Objective:** Verify admin can view and manage patients

**Preconditions:**
- Admin logged in
- Patients exist

**Test Steps:**
1. Navigate to `/admin/patients`
2. Verify patient list displays
3. Search for patient
4. Filter by country/city
5. Click on patient
6. Verify patient detail page
7. View patient cases
8. View patient history
9. Update patient information (if needed)

**Expected Results:**
- ✅ Patient list displays
- ✅ Search works
- ✅ Filters work
- ✅ Patient detail page loads
- ✅ Patient cases visible
- ✅ Patient history visible
- ✅ Data is accurate

**Test Data:**
- Multiple patients
- Different countries/cities
- Cases linked to patients

**Edge Cases:**
- ❌ No patients exist
- ❌ Patient with no cases
- ❌ Patient with missing data
- ❌ Very large patient list

**API Endpoints to Test:**
- `GET /api/admin/patients`
- `GET /api/admin/patients/[id]`

---

## Feature 10: Hospital Portal (Basic)

### Priority: HIGH
### Dependencies: Hospital Registration, Cases, Quotes

### Test Scenarios

#### TC-HOSP-001: Hospital Registration
**Objective:** Verify hospitals can register on platform

**Preconditions:**
- Registration page accessible
- Email service configured

**Test Steps:**
1. Navigate to `/hospital/register`
2. Fill registration form:
   - Hospital name
   - Email
   - Phone
   - Address
   - City
   - Country
   - Accreditation details
   - Documents (certificates)
3. Submit registration
4. Verify registration submitted
5. Verify email confirmation sent
6. Login as admin
7. Verify registration appears in pending
8. Approve registration
9. Verify hospital account activated
10. Verify notification sent to hospital

**Expected Results:**
- ✅ Registration form displays
- ✅ Form validation works
- ✅ Registration submitted successfully
- ✅ Hospital record created with status "PENDING"
- ✅ Email confirmation sent
- ✅ Admin can see pending registrations
- ✅ Approval process works
- ✅ Hospital account activated
- ✅ Hospital can login after approval

**Test Data:**
```json
{
  "name": "Test Hospital",
  "email": "hospital@test.com",
  "phone": "+1234567890",
  "address": "123 Hospital St",
  "city": "Bangalore",
  "country": "India",
  "accreditation": "NABH"
}
```

**Edge Cases:**
- ❌ Duplicate email
- ❌ Invalid email format
- ❌ Missing required fields
- ❌ Invalid document format
- ❌ Very large documents

**API Endpoints to Test:**
- `POST /api/hospital/register`
- `GET /api/admin/hospitals/registrations`
- `POST /api/admin/hospitals/[id]/approve`

---

#### TC-HOSP-002: Hospital Dashboard
**Objective:** Verify hospital dashboard displays correctly

**Preconditions:**
- Hospital logged in
- Hospital has assigned cases

**Test Steps:**
1. Login as hospital
2. Navigate to `/hospital`
3. Verify dashboard loads
4. Verify metrics display:
   - Assigned cases
   - Pending quotes
   - Completed cases
   - Revenue
5. Verify recent cases list
6. Verify quick actions
7. Verify charts display

**Expected Results:**
- ✅ Dashboard loads correctly
- ✅ Metrics are accurate
- ✅ Cases list displays
- ✅ Charts render
- ✅ Quick actions work
- ✅ Data refreshes correctly

**Test Data:**
- Assigned cases
- Quotes created
- Completed cases

**Edge Cases:**
- ❌ No assigned cases
- ❌ No quotes created
- ❌ Missing data

**API Endpoints to Test:**
- `GET /api/hospital/dashboard`

---

#### TC-HOSP-003: Case Assignment View
**Objective:** Verify hospitals can see assigned cases

**Preconditions:**
- Hospital logged in
- Cases assigned to hospital

**Test Steps:**
1. Navigate to `/hospital/cases`
2. Verify assigned cases list
3. Filter by status
4. Search cases
5. Click on case
6. Verify case details
7. Verify can create quote
8. Verify can upload documents

**Expected Results:**
- ✅ Cases list displays
- ✅ Only hospital's assigned cases shown
- ✅ Filters work
- ✅ Search works
- ✅ Case detail accessible
- ✅ Quote creation accessible
- ✅ Document upload accessible

**Test Data:**
- Cases assigned to hospital
- Different case statuses

**Edge Cases:**
- ❌ No assigned cases
- ❌ Case unassigned
- ❌ Missing case data

**API Endpoints to Test:**
- `GET /api/hospital/cases`
- `GET /api/hospital/cases/[id]`

---

## Integration Testing

### Priority: CRITICAL

### Test Scenarios

#### TC-INT-001: End-to-End Case Flow
**Objective:** Verify complete case workflow from creation to closure

**Test Steps:**
1. Public user submits treatment plan request
2. Case created with status "NEW"
3. Admin assigns case to staff
4. Staff reviews case and assigns to hospital
5. Hospital creates quote
6. Quote shared with patient
7. Patient compares quotes
8. Patient accepts quote
9. Patient makes payment
10. Invoice generated
11. Appointment scheduled
12. Documents exchanged
13. Case marked as "IN_PROGRESS"
14. Treatment completed
15. Case marked as "CLOSED"

**Expected Results:**
- ✅ Each step completes successfully
- ✅ Status transitions correctly
- ✅ Notifications sent at each step
- ✅ Data integrity maintained
- ✅ All stakeholders can see updates
- ✅ Audit trail complete

---

#### TC-INT-002: Multi-User Concurrent Access
**Objective:** Verify system handles concurrent users

**Test Steps:**
1. Login 10+ users simultaneously
2. Each user performs different actions
3. Verify no data corruption
4. Verify no deadlocks
5. Verify performance acceptable

**Expected Results:**
- ✅ All users can access system
- ✅ No data corruption
- ✅ No deadlocks
- ✅ Response time acceptable (<2 seconds)
- ✅ Database transactions work correctly

---

## Performance Testing

### Priority: HIGH

### Test Scenarios

#### TC-PERF-001: Page Load Performance
**Objective:** Verify pages load within acceptable time

**Test Steps:**
1. Measure page load times for:
   - Homepage
   - Dashboard
   - Case list
   - Case detail
2. Verify all pages load <3 seconds
3. Verify API responses <1 second

**Expected Results:**
- ✅ Homepage loads <2 seconds
- ✅ Dashboard loads <3 seconds
- ✅ Case list loads <2 seconds
- ✅ Case detail loads <2 seconds
- ✅ API responses <1 second

---

#### TC-PERF-002: Database Query Performance
**Objective:** Verify database queries are optimized

**Test Steps:**
1. Run queries with large datasets
2. Measure query execution time
3. Verify indexes are used
4. Verify no N+1 queries

**Expected Results:**
- ✅ Queries execute <500ms
- ✅ Indexes used correctly
- ✅ No N+1 query problems
- ✅ Database connection pooling works

---

## Security Testing

### Priority: CRITICAL

### Test Scenarios

#### TC-SEC-001: SQL Injection Prevention
**Objective:** Verify SQL injection attacks are prevented

**Test Steps:**
1. Attempt SQL injection in:
   - Login form
   - Search fields
   - URL parameters
2. Verify attacks blocked
3. Verify error messages don't expose database structure

**Expected Results:**
- ✅ SQL injection attempts blocked
- ✅ Parameterized queries used
- ✅ Error messages generic
- ✅ No database structure exposed

---

#### TC-SEC-002: XSS Prevention
**Objective:** Verify XSS attacks are prevented

**Test Steps:**
1. Attempt XSS in:
   - Form fields
   - URL parameters
   - Chat messages
2. Verify scripts not executed
3. Verify input sanitized

**Expected Results:**
- ✅ XSS attempts blocked
- ✅ Input sanitized
- ✅ Output escaped
- ✅ Scripts not executed

---

#### TC-SEC-003: Authentication Bypass
**Objective:** Verify authentication cannot be bypassed

**Test Steps:**
1. Attempt to access protected routes without login
2. Attempt to access other users' data
3. Attempt to modify session tokens
4. Verify all attempts blocked

**Expected Results:**
- ✅ Protected routes require authentication
- ✅ Users can only access own data
- ✅ Session tokens cannot be modified
- ✅ Unauthorized access logged

---

## Test Execution Checklist

### Pre-Testing Setup
- [ ] Test environment configured
- [ ] Test database seeded
- [ ] Test users created (all roles)
- [ ] Test data prepared
- [ ] Third-party services configured (test mode)
- [ ] Test tools installed

### Test Execution
- [ ] All test cases executed
- [ ] Test results documented
- [ ] Bugs logged
- [ ] Test coverage measured
- [ ] Performance benchmarks recorded

### Post-Testing
- [ ] Test report generated
- [ ] Bugs prioritized
- [ ] Retesting completed
- [ ] Sign-off obtained

---

## Test Data Requirements

### Test Users
- Super Admin: `admin@test.com`
- Staff: `staff@test.com`
- Patient: `patient@test.com`
- Hospital: `hospital@test.com`

### Test Cases
- Case with status NEW
- Case with status QUOTE_SHARED
- Case with status IN_PROGRESS
- Case with status CLOSED

### Test Quotes
- Quote with status PENDING
- Quote with status ACCEPTED
- Quote with status REJECTED

### Test Documents
- PDF document (medical report)
- Image document (X-ray)
- Document with expiry date

---

## Bug Severity Levels

### Critical (P0)
- System crash
- Data loss
- Security vulnerability
- Payment failure

### High (P1)
- Core feature broken
- Data corruption
- Performance degradation
- Authentication failure

### Medium (P2)
- Feature partially broken
- UI issues
- Minor data issues
- Performance issues

### Low (P3)
- UI polish
- Minor bugs
- Enhancement requests

---

## Test Reporting Template

```
Test Case ID: TC-XXX-XXX
Feature: [Feature Name]
Priority: [Critical/High/Medium/Low]
Status: [Pass/Fail/Blocked]
Execution Date: [Date]
Executed By: [Tester Name]
Environment: [Test/Staging/Production]
Browser: [Chrome/Firefox/Safari]
Device: [Desktop/Mobile/Tablet]

Test Steps:
1. [Step 1]
2. [Step 2]
...

Expected Result: [Expected outcome]
Actual Result: [Actual outcome]
Screenshots: [Links]
Notes: [Additional notes]
```

---

**Document End**

This comprehensive testing document covers all must-have features with detailed test procedures. Each test case includes preconditions, steps, expected results, edge cases, and API endpoints to test.

