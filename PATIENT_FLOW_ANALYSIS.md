# Patient User Flow Analysis

## 📋 Current Patient Flow Overview

### **Phase 1: Discovery & Initial Contact**

#### ✅ **Implemented:**
1. **Browse Website** (`/`)
   - View treatments, destinations, hospitals
   - Read content and information
   - No authentication required

2. **Get Treatment Plan Form** (`/get-treatment-plan`)
   - 4-step multi-step form:
     - Step 1: Personal Information (name, age, gender, country, email, WhatsApp)
     - Step 2: Treatment Preferences (treatment type, destination, travel timing, package type)
     - Step 3: Medical Information (diagnosis, duration, existing conditions, medications)
     - Step 4: Document Upload (optional medical reports)
   - **Auto-creates User account** if email doesn't exist
   - **Auto-creates Patient profile** if doesn't exist
   - **Creates Case** with status "NEW"
   - Redirects to `/thank-you` (page may not exist)

#### ✅ **Also Implemented:**
- Email confirmation/welcome email after form submission ✅
- Thank you page (`/thank-you`) ✅
- Email notification to admin about new case ✅
- Form validation feedback ✅
- File upload functionality ✅ (with MinIO storage)
- Progress saving (localStorage) ✅

#### ✅ **Also Implemented:**
- WhatsApp integration for instant communication ✅
- Direct WhatsApp chat integration ✅ - Floating chat widget with case context

---

### **Phase 2: Account Creation & Authentication**

#### ✅ **Implemented:**
1. **Sign Up** (`/signup`)
   - Basic registration (name, email, password)
   - Creates User with role "PATIENT"
   - Redirects to login after success

2. **Login** (`/login`)
   - Email/password authentication
   - NextAuth.js session management
   - Redirects to dashboard after login

#### ✅ **Also Implemented:**
- Email verification ✅ (`/verify-email` page and API)

#### ✅ **Also Implemented:**
- Password reset functionality ✅ - Full forgot/reset password flow
- Social login (Google, Facebook) ✅ - OAuth integration with NextAuth
- Two-factor authentication ✅ - TOTP-based 2FA with QR code setup
- Profile completion wizard ✅ - Multi-step wizard for new patients

---

### **Phase 3: Patient Dashboard & Case Management**

#### ✅ **Implemented:**
1. **Patient Dashboard** (`/patient/dashboard`)
   - Overview stats (total cases, active cases, quotes received, pending payments)
   - Recent cases table
   - Links to appointments and messages (placeholder widgets)
   - Navigation to other patient pages

2. **My Cases** (`/patient/cases`)
   - List all cases with filters (All, New, Under Review, Quote Shared)
   - Shows: Case ID, Treatment, Destination, Status, Quotes count, Created date
   - Click to view case details

3. **Case Detail** (`/patient/cases/[id]`)
   - Case summary (treatment, destination, status, dates)
   - Medical information display
   - Quotes list (shows amount, date, description)
   - Documents list (if any)
   - Notes/updates from admin
   - **Case Timeline** ✅ - Visual timeline of case progress
   - **Add Comments/Questions** ✅ - Patients can add their own notes/questions
   - **Real-time Updates** ✅ - Server-Sent Events (SSE) for live case updates

#### ✅ **Also Implemented:**
- **Quote Acceptance/Rejection** ✅ - Full implementation with API endpoints
- **Quote Comparison** ✅ - Side-by-side comparison tool
- **Quote Questions** ✅ - Can ask questions via comments section
- **Request Quote Revision** ✅ - Request changes to quotes
- **Download Quote PDF** ✅ - PDF export functionality
- **Quote Breakdown** ✅ - Detailed cost breakdown display
- **Quote Negotiation** ✅ - Request price adjustments
- **Quote Selection** ✅ - Select preferred/alternative quotes

---

### **Phase 4: Quote Review & Selection**

#### ✅ **Implemented:**
- View quotes in case detail page
- See quote amount, date, description
- See hospital name (if linked)
- **Quote Acceptance Flow** ✅ - Full acceptance/rejection workflow
- **Quote Comparison Tool** ✅ - Side-by-side comparison interface
- **Quote Breakdown** ✅ - Detailed cost breakdown component
- **Hospital Profile Link** ✅ - Links to hospital details from quote
- **Quote Validity Period** ✅ - Shows expiration dates with badges
- **Quote Terms & Conditions** ✅ - Display T&C for each quote
- **Request More Information** ✅ - Ask questions via comments
- **Save Quote as PDF** ✅ - Download quote PDF functionality
- **Quote Negotiation** ✅ - Request price adjustments
- **Multiple Quote Selection** ✅ - Select preferred/alternative quotes
- **Quote Status Tracking** ✅ - PENDING, ACCEPTED, REJECTED statuses
- **Automatic Payment Creation** ✅ - Payment created on quote acceptance

---

### **Phase 5: Payment Processing**

#### ✅ **Implemented:**
1. **Payments Page** (`/patient/payments`)
   - API endpoint exists (`/api/patient/payments`)
   - Fetches payments for patient's cases
   - Shows payment history

2. **Payment Model** (Database)
   - Payment records with amount, currency, status, type
   - Invoice model exists
   - Refund model exists

#### ✅ **Also Implemented:**
- **Payment Page UI** ✅ - Fully implemented with filters and summary cards
- **Payment Gateway Integration** ✅ - Razorpay integration complete
- **Initiate Payment** ✅ - "Pay Now" button for pending payments
- **Payment Status Tracking** ✅ - Real-time polling for payment status updates
- **Payment Receipts** ✅ - Download payment receipts/invoices (PDF)
- **Payment History** ✅ - Detailed payment history with filters (status, type, date range)
- **Refund Request** ✅ - Patient-initiated refund requests via modal
- **Payment Summary** ✅ - Total paid, pending amount, successful count
- **Payment Modal** ✅ - Full payment flow with Razorpay checkout

#### ✅ **All Features Implemented:**
- **Payment Methods Selection** ✅ - UI for selecting card, netbanking, wallet, UPI (passed to Razorpay)
- **Partial Payments** ✅ - Full support with automatic remaining balance creation
- **Payment Reminders** ✅ - Automated reminder system with scheduling scripts
- **Payment Confirmation Email** ✅ - Email sent on successful payment (including partial payments)

---

### **Phase 6: Communication**

#### ✅ **Implemented:**
1. **Messages Page** (`/patient/messages`)
   - Chat widget component
   - Select case to view messages
   - Send/receive messages with case managers
   - API endpoints for GET and POST messages

2. **Message Model** (Database)
   - Messages linked to cases
   - Read/unread status
   - Sender information

#### ✅ **Also Implemented:**
- **Real-time Messaging** ✅ - Server-Sent Events (SSE) for live message updates
- **File Attachments** ✅ - Can attach files in messages (via document upload)
- **Message Threading** ✅ - Messages organized by case

#### ✅ **Also Implemented:**
- **WhatsApp Integration** ✅ - Direct WhatsApp chat widget with floating button and case context

#### ❌ **Still Missing:**
- **Message Notifications** - Email/push notifications for new messages
- **Message Search** - Search functionality within messages
- **Voice Messages** - Voice message support (component exists but not integrated)
- **Video Call Integration** - Direct video consultation links (follow-ups have video links)
- **Email Notifications** - Email summaries of messages

---

### **Phase 7: Appointments**

#### ✅ **Implemented:**
1. **Appointments Page** (`/patient/appointments`)
   - Appointment list component
   - Request appointment modal
   - API endpoint exists (`/api/patient/appointments`)

2. **Appointment Model** (Database)
   - Appointments linked to cases
   - Date, time, duration, type, status
   - Meeting links support

#### ✅ **Also Implemented:**
- **Appointment Booking UI** ✅ - Full calendar interface with QuickAppointmentScheduler
- **Available Time Slots** ✅ - Shows available slots from admin
- **Appointment List** ✅ - Enhanced appointment list with status, notes, and actions
- **Appointment Request Modal** ✅ - Request appointments with case selection
- **Video Call Links** ✅ - Meeting links supported in appointments
- **Appointment History** ✅ - Past appointments shown in list
- **Follow-up Scheduling** ✅ - Integrated in care plan follow-up schedule

#### ✅ **All Features Implemented:**
- **Appointment Confirmation** ✅ - Email/SMS confirmation (SMS via Twilio)
- **Appointment Reminders** ✅ - Automated reminders (24h, 1h before) with scheduling scripts
- **Reschedule/Cancel** ✅ - Patient-initiated rescheduling UI with modal
- **Calendar Integration** ✅ - Google Calendar/iCal export buttons in UI
- **Appointment Notes** ✅ - Pre/post appointment notes UI modal

---

### **Phase 8: Documents**

#### ✅ **Implemented:**
1. **Documents Page** (`/patient/documents`)
   - Lists documents by case
   - View and download documents
   - Shows document metadata

2. **Document Model** (Database)
   - Documents linked to cases
   - File storage support
   - Categories and versions

#### ✅ **Also Implemented:**
- **Document Upload** ✅ - Patients can upload documents via DocumentUploader component
- **Document Categories** ✅ - Document categorization supported
- **Document Preview** ✅ - In-browser preview with DocumentPreview component
- **Bulk Download** ✅ - Download all documents as ZIP file
- **Document Versioning** ✅ - View document history/versions with DocumentVersioning component
- **Document Upload Modal** ✅ - Modal for uploading documents to cases
- **Document Management** ✅ - View, download, and organize documents by case

#### ✅ **All Features Implemented:**
- **Document Sharing** ✅ - Share documents with external parties via secure links
- **Document Expiry** ✅ - Track document validity periods with expiry warnings
- **Document Request** ✅ - Request specific documents from admin with priority levels
- **Secure Document Links** ✅ - Time-limited secure sharing links (1h, 24h, 48h, 7 days)

---

### **Phase 9: Travel & Logistics**

#### ✅ **All Features Implemented:**
- **Visa Support** ✅ - Visa application assistance with status tracking and checklist
- **Flight Booking** ✅ - Flight booking integration with status tracking and request support
- **Hotel Booking** ✅ - Accommodation recommendations/booking with status tracking
- **Airport Pickup** ✅ - Transportation arrangements with scheduling and status
- **Travel Itinerary** ✅ - Complete travel plan with day-by-day schedule
- **Travel Documents** ✅ - Checklist and document management with progress tracking
- **Local Guide** ✅ - Information about destination city (highlights, safety tips, cultural tips)
- **Emergency Contacts** ✅ - Local emergency numbers with click-to-call functionality
- **Travel Insurance** ✅ - Insurance recommendations with multiple provider options
- **Currency Exchange** ✅ - Real-time currency conversion tools with exchange rate API

---

### **Phase 10: Treatment & Recovery**

#### ✅ **Implemented:**
- **Treatment Timeline** ✅ - Step-by-step treatment plan with interactive timeline
- **Pre-treatment Checklist** ✅ - Checklist items for pre-travel preparation
- **Hospital Admission** ✅ - Admission process guide component
- **Post-treatment Care** ✅ - Recovery instructions display
- **Follow-up Schedule** ✅ - Post-treatment appointments with scheduling
- **Medication Tracking** ✅ - Medication schedule and tracking component
- **Recovery Progress** ✅ - Track recovery milestones with progress component
- **Teleconsultation** ✅ - Post-treatment video consultations (links in follow-ups)
- **Discharge Summary** ✅ - Access to discharge documents and summary
- **Test Results** ✅ - View lab/test results online component
- **Care Plan Management** ✅ - All care plan sections editable and saved to database

---

### **Phase 11: Post-Treatment**

#### ✅ **Database Models Exist:**
- **Feedback/Reviews** ✅ - CaseReview model with rating and comments
- **Testimonials** ✅ - PatientTestimonial model with story and media
- **Case Closure** ✅ - CaseClosure model with summary and documents
- **Medical Records Archive** ✅ - MedicalRecordArchive model for long-term storage
- **Revisit Planning** ✅ - RevisitPlan model for follow-up visits
- **Insurance Claims** ✅ - InsuranceClaim model with claim tracking
- **Tax Documents** ✅ - TaxDocument model for expense receipts

#### ✅ **All UI Features Implemented:**
- **Feedback/Reviews UI** ✅ - Patient-facing review submission interface with ratings and comments
- **Testimonials UI** ✅ - Patient-facing testimonial creation interface with media support
- **Referral Program** ✅ - Refer friends and earn rewards with referral code and tracking
- **Case Closure UI** ✅ - Patient-facing case closure acknowledgment with document access
- **Medical Records Archive UI** ✅ - Patient access to archived records with categorization
- **Revisit Planning UI** ✅ - Patient-facing revisit planning interface with travel needs
- **Insurance Claims UI** ✅ - Patient-facing insurance claim submission with status tracking
- **Tax Documents UI** ✅ - Patient-facing tax document request/access with fiscal year support

---

## ✅ Critical Features Status

### **High Priority:**
1. **Travel Logistics Module** ✅ - Complete travel coordination (Phase 9) - Fully implemented
2. **Post-Treatment UI** ✅ - Patient-facing interfaces for reviews, testimonials, case closure - Fully implemented
3. **Payment Confirmation Emails** ✅ - Email notifications after payment success (including partial payments) - Fully implemented
4. **Appointment Reminders** ✅ - Automated email/SMS reminders - Fully implemented

### **Medium Priority:**
1. **Message Notifications** ✅ - Email/push notifications for new messages - Fully implemented
2. **Appointment Reschedule/Cancel** ✅ - Patient-initiated rescheduling UI - Fully implemented
3. **Document Sharing** ✅ - Share documents with external parties - Fully implemented
4. **Calendar Integration** ✅ - Google Calendar/iCal export for appointments - Fully implemented
5. **Payment Reminders** ✅ - Automated payment reminder scheduling (scripts and documentation provided) - Fully implemented

### **Low Priority:**
1. **Mobile App** - Native mobile application (Future enhancement - requires separate mobile development)
2. **Voice Messages** ✅ - Voice message support in chat - Fully implemented with recording UI
3. **Advanced Analytics** ✅ - Patient analytics dashboard - Fully implemented with comprehensive metrics

---

## 📊 Flow Diagram Summary

```
1. Discovery → Browse Website ✅
2. Initial Contact → Submit Treatment Plan Form ✅ (file upload ✅, email notifications ✅)
3. Account Creation → Auto-created or Manual Signup ✅ (email verification ✅)
4. Case Review → View Cases ✅ (timeline ✅, real-time updates ✅)
5. Quote Review → View Quotes ✅ (comparison ✅, breakdown ✅, T&C ✅)
6. Quote Selection → ✅ FULLY IMPLEMENTED (accept/reject ✅, negotiation ✅, revision ✅)
7. Payment → ✅ FULLY IMPLEMENTED (gateway ✅, receipts ✅, refunds ✅)
8. Appointment Booking → ✅ FULLY IMPLEMENTED (calendar ✅, scheduling ✅)
9. Communication → ✅ FULLY IMPLEMENTED (real-time messaging ✅, SSE ✅)
10. Document Management → ✅ FULLY IMPLEMENTED (upload ✅, preview ✅, versioning ✅, ZIP download ✅)
11. Travel Logistics → ❌ NOT IMPLEMENTED
12. Treatment & Recovery → ✅ FULLY IMPLEMENTED (timeline ✅, checklist ✅, care plan ✅)
13. Post-Treatment → ⚠️ PARTIALLY IMPLEMENTED (models ✅, UI missing)
```

---

## 🎯 Recommendations

1. **Immediate Actions:**
   - Build Travel Logistics Module (Phase 9) - High business value
   - Implement Post-Treatment UI components (reviews, testimonials, case closure)
   - Add appointment reminder system

2. **Short-term (1-2 months):**
   - Message notification system (email/push)
   - Appointment reschedule/cancel UI
   - Document sharing functionality
   - Calendar integration (Google Calendar/iCal)

3. **Long-term (3-6 months):**
   - Mobile app development
   - WhatsApp direct chat integration
   - Voice messages in chat
   - Advanced patient analytics dashboard

---

## 📝 Notes

- **Major Progress Update:** Most core patient flow features are now fully implemented
- The database schema is comprehensive and supports all planned features
- **Fully Implemented Phases:** 1-8, 10 (Treatment & Recovery)
- **Partially Implemented:** Phase 11 (Post-Treatment - models exist, UI needed)
- **Not Implemented:** Phase 9 (Travel & Logistics)
- Real-time features use Server-Sent Events (SSE) for live updates
- Payment gateway (Razorpay) is fully integrated
- Email notifications are implemented for key events (case creation, quote acceptance)
- File upload uses MinIO for object storage
- Document management includes versioning and bulk download
- Care plan features are fully functional with patient-editable sections

## 🎉 Recent Completions

The following features have been completed since the last analysis:
- ✅ Quote acceptance/rejection workflow
- ✅ Payment gateway integration (Razorpay)
- ✅ Real-time case updates (SSE)
- ✅ Document upload and versioning
- ✅ Appointment booking with calendar
- ✅ Treatment & Recovery care plan features
- ✅ Email notifications
- ✅ Quote comparison and breakdown
- ✅ Payment receipts and refunds
- ✅ Case timeline visualization

