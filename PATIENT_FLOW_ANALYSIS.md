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

#### ❌ **Missing:**
- Email confirmation/welcome email after form submission
- Thank you page (`/thank-you`)
- Email notification to admin about new case
- WhatsApp integration for instant communication
- Form validation feedback
- File upload functionality (currently mocked)
- Progress saving (if user closes browser mid-form)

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

#### ❌ **Missing:**
- Email verification
- Password reset functionality
- Social login (Google, Facebook)
- Two-factor authentication
- Account activation email
- Profile completion wizard for new patients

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

#### ❌ **Missing:**
- **Quote Acceptance/Rejection** - Patients can't accept or reject quotes
- **Quote Comparison** - No side-by-side comparison of multiple quotes
- **Quote Questions** - Can't ask questions about quotes
- **Case Status Updates** - No real-time notifications when case status changes
- **Case Timeline** - Visual timeline of case progress
- **Add Comments/Questions** - Patients can't add their own notes/questions
- **Request Quote Revision** - Can't request changes to quotes
- **Download Quote PDF** - No PDF export of quotes

---

### **Phase 4: Quote Review & Selection**

#### ✅ **Implemented:**
- View quotes in case detail page
- See quote amount, date, description
- See hospital name (if linked)

#### ❌ **Missing:**
- **Quote Acceptance Flow** - No way to accept a quote
- **Quote Comparison Tool** - Compare multiple quotes side-by-side
- **Quote Breakdown** - Detailed cost breakdown (procedure, stay, medications, etc.)
- **Hospital Profile Link** - Link to hospital details from quote
- **Quote Validity Period** - Show expiration dates
- **Quote Terms & Conditions** - Display T&C for each quote
- **Request More Information** - Button to ask questions about quote
- **Save Quote as PDF** - Download quote for records
- **Quote Negotiation** - Request price adjustments
- **Multiple Quote Selection** - Select preferred quote and alternatives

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

#### ❌ **Missing:**
- **Payment Page UI** - Page exists but may not be fully implemented
- **Payment Gateway Integration** - Razorpay file exists but integration incomplete
- **Initiate Payment** - No button to start payment from quote
- **Payment Methods** - No selection of payment method (card, bank transfer, etc.)
- **Payment Status Tracking** - Real-time payment status updates
- **Payment Receipts** - Download payment receipts/invoices
- **Payment History** - Detailed payment history with filters
- **Partial Payments** - Support for installment payments
- **Payment Reminders** - Automated reminders for pending payments
- **Refund Request** - Patient-initiated refund requests
- **Payment Confirmation Email** - Email after successful payment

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

#### ❌ **Missing:**
- **Real-time Messaging** - No WebSocket/real-time updates
- **Message Notifications** - No email/push notifications for new messages
- **File Attachments** - Can't attach files in messages
- **Message Search** - No search functionality
- **Message Threading** - Better organization of conversations
- **Voice Messages** - No voice message support
- **Video Call Integration** - No video consultation links
- **WhatsApp Integration** - No direct WhatsApp chat
- **Email Notifications** - No email summaries of messages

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

#### ❌ **Missing:**
- **Appointment Booking UI** - Full calendar interface
- **Available Time Slots** - Show available slots from admin
- **Appointment Confirmation** - Email/SMS confirmation
- **Appointment Reminders** - Automated reminders (24h, 1h before)
- **Reschedule/Cancel** - Patient-initiated rescheduling
- **Video Call Links** - Auto-generate Zoom/Google Meet links
- **Appointment History** - Past appointments archive
- **Calendar Integration** - Add to Google Calendar/iCal
- **Appointment Notes** - Pre/post appointment notes
- **Follow-up Scheduling** - Easy scheduling of follow-ups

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

#### ❌ **Missing:**
- **Document Upload** - Patients can't upload new documents
- **Document Categories** - Better organization (Lab Reports, Prescriptions, etc.)
- **Document Preview** - In-browser preview (PDF viewer)
- **Document Sharing** - Share documents with external parties
- **Document Expiry** - Track document validity periods
- **Bulk Download** - Download all documents as ZIP
- **Document Request** - Request specific documents from admin
- **Secure Document Links** - Time-limited secure sharing links
- **Document Versioning** - View document history/versions

---

### **Phase 9: Travel & Logistics**

#### ❌ **Completely Missing:**
- **Visa Support** - Visa application assistance
- **Flight Booking** - Integration with flight booking
- **Hotel Booking** - Accommodation recommendations/booking
- **Airport Pickup** - Transportation arrangements
- **Travel Itinerary** - Complete travel plan
- **Travel Documents** - Checklist and document management
- **Local Guide** - Information about destination city
- **Emergency Contacts** - Local emergency numbers
- **Travel Insurance** - Insurance recommendations
- **Currency Exchange** - Currency conversion tools

---

### **Phase 10: Treatment & Recovery**

#### ❌ **Completely Missing:**
- **Treatment Timeline** - Step-by-step treatment plan
- **Pre-treatment Checklist** - What to do before travel
- **Hospital Admission** - Admission process guide
- **Post-treatment Care** - Recovery instructions
- **Follow-up Schedule** - Post-treatment appointments
- **Medication Tracking** - Medication schedule and reminders
- **Recovery Progress** - Track recovery milestones
- **Teleconsultation** - Post-treatment video consultations
- **Discharge Summary** - Access to discharge documents
- **Test Results** - View lab/test results online

---

### **Phase 11: Post-Treatment**

#### ❌ **Completely Missing:**
- **Feedback/Reviews** - Rate hospital and service
- **Testimonials** - Share treatment experience
- **Referral Program** - Refer friends and earn rewards
- **Case Closure** - Final case summary and documents
- **Medical Records Archive** - Long-term record storage
- **Revisit Planning** - Plan follow-up visits
- **Insurance Claims** - Assistance with insurance claims
- **Tax Documents** - Medical expense receipts for tax

---

## 🔴 Critical Missing Features

### **High Priority:**
1. **Quote Acceptance Flow** - Patients need to accept quotes to proceed
2. **Payment Gateway Integration** - Complete payment processing
3. **Email Notifications** - Critical updates via email
4. **File Upload** - Actual document upload functionality
5. **Real-time Updates** - WebSocket for live case updates
6. **Quote Comparison** - Compare multiple quotes easily

### **Medium Priority:**
1. **Appointment Booking** - Full calendar-based booking
2. **Document Upload** - Patient-initiated document uploads
3. **Message Notifications** - Push/email notifications
4. **Case Timeline** - Visual progress tracking
5. **Payment Receipts** - Downloadable invoices

### **Low Priority:**
1. **Travel Logistics** - Full travel coordination
2. **Social Login** - OAuth integration
3. **Mobile App** - Native mobile application
4. **Advanced Analytics** - Patient analytics dashboard

---

## 📊 Flow Diagram Summary

```
1. Discovery → Browse Website ✅
2. Initial Contact → Submit Treatment Plan Form ✅ (partial - file upload missing)
3. Account Creation → Auto-created or Manual Signup ✅
4. Case Review → View Cases ✅
5. Quote Review → View Quotes ✅ (missing: accept/reject)
6. Quote Selection → ❌ NOT IMPLEMENTED
7. Payment → ❌ PARTIALLY IMPLEMENTED (UI missing, gateway incomplete)
8. Appointment Booking → ❌ PARTIALLY IMPLEMENTED (UI incomplete)
9. Communication → ✅ Basic messaging works
10. Document Management → ✅ View only (upload missing)
11. Travel Logistics → ❌ NOT IMPLEMENTED
12. Treatment → ❌ NOT IMPLEMENTED
13. Post-Treatment → ❌ NOT IMPLEMENTED
```

---

## 🎯 Recommendations

1. **Immediate Actions:**
   - Implement quote acceptance/rejection
   - Complete payment gateway integration
   - Add email notifications for key events
   - Fix file upload in treatment plan form

2. **Short-term (1-2 months):**
   - Build quote comparison tool
   - Complete appointment booking system
   - Add document upload for patients
   - Implement real-time notifications

3. **Long-term (3-6 months):**
   - Travel logistics module
   - Post-treatment care tracking
   - Mobile app development
   - Advanced analytics

---

## 📝 Notes

- The database schema is well-designed and supports most features
- API endpoints exist but some UI components are incomplete
- Authentication works but lacks email verification
- The foundation is solid, but many user-facing features need completion

