# AstraVeda Medical Tourism Platform - Complete Features List

## Table of Contents
1. [Public Website Features](#public-website-features)
2. [Authentication & User Management](#authentication--user-management)
3. [Patient Portal Features](#patient-portal-features)
4. [Hospital Portal Features](#hospital-portal-features)
5. [Admin Portal Features](#admin-portal-features)
6. [Core System Features](#core-system-features)
7. [Database Models & Entities](#database-models--entities)
8. [Technical Infrastructure](#technical-infrastructure)

---

## Public Website Features

### Homepage
- **Hero Section** - Main landing area with call-to-action
- **Trust Strip** - Trust indicators and statistics
- **Treatment Finder** - Quick search and filter for treatments
- **Why India Section** - Benefits of medical tourism in India
- **Why AstraVeda Section** - Platform differentiators
- **Specialties Section** - Medical specialties showcase
- **Destinations Section** - Featured medical tourism destinations
- **Featured Hospitals** - Hospital highlights
- **Process Steps** - Step-by-step patient journey
- **Cost Comparison** - Price comparison with other countries
- **Interactive Cost Calculator** - Real-time treatment cost estimation
- **Testimonials** - Patient success stories
- **Case Snapshots** - Brief case study previews
- **Safety & Ethics** - Safety standards and ethical practices
- **Travel Support** - Travel assistance information
- **Blog Preview** - Latest blog posts
- **FAQ Teaser** - Frequently asked questions preview
- **Final CTA** - Call-to-action section

### Treatment Pages
- **Treatments Listing** - Browse all available treatments
- **Treatment Detail Pages** - Individual treatment information
- **Browse by Concern** - Filter treatments by medical condition
- **Core Specialties** - Main medical specialties
- **Specialty Blocks** - Detailed specialty information
- **Condition Shortcuts** - Quick access to common conditions
- **Treatment Expectations** - What to expect from treatments
- **Cost Ranges** - Treatment pricing information
- **Destination Matrix** - Treatment availability by destination
- **Treatment FAQ** - Treatment-specific FAQs
- **Treatment Comparison** - Compare multiple treatments side-by-side

### Destination Pages
- **Destinations Listing** - All available destinations
- **Destination Detail Pages** - City-specific information
- **City Information** - Bangalore, Hubli, Mangalore, Mysuru, Udupi
- **Destination Hospitals** - Hospitals in each destination
- **Destination Treatments** - Available treatments per destination

### Hospital Pages
- **Hospitals Listing** - Browse all partner hospitals
- **Hospital Detail Pages** - Individual hospital profiles
- **Hospital Profiles** - Detailed hospital information
- **Hospital Specialties** - Specialties offered by each hospital
- **Hospital Facilities** - Available facilities and amenities
- **Hospital Doctors** - Medical team information

### Other Public Pages
- **About Us** - Company information
- **Blog** - Medical tourism blog posts
- **Success Stories** - Patient success stories
- **FAQ** - Frequently asked questions
- **Contact** - Contact form and information
- **Careers** - Job listings
- **Privacy Policy** - Privacy policy page
- **Terms of Service** - Terms and conditions
- **Get Treatment Plan** - Multi-step treatment plan request form
- **Cost Calculator** - Standalone cost calculator page

---

## Authentication & User Management

### Authentication
- **Email/Password Login** - Traditional email and password authentication
- **Google OAuth** - Sign in with Google
- **Facebook OAuth** - Sign in with Facebook
- **Email Verification** - Email verification system
- **Password Reset** - Forgot password functionality
- **Password Reset Email** - Secure password reset via email
- **Two-Factor Authentication (2FA)** - OTP-based 2FA support
- **Session Management** - Secure session handling
- **Role-Based Access Control** - SUPER_ADMIN, STAFF, HOSPITAL, PATIENT roles

### User Management
- **User Registration** - Patient and hospital registration
- **Profile Completion** - Onboarding flow for new users
- **User Profiles** - Comprehensive user profile management
- **Profile Settings** - Update personal information
- **Security Settings** - Password change, 2FA setup
- **Account Deletion** - Account deletion functionality

---

## Patient Portal Features

### Dashboard
- **Patient Dashboard** - Overview of patient's medical journey
- **Case Statistics** - Total cases, active cases, quotes received, pending payments
- **Recent Cases** - Quick access to recent cases
- **Case Timeline** - Visual timeline of case progress
- **Quick Actions** - Fast access to common tasks
- **Notifications Summary** - Recent notifications preview

### Case Management
- **My Cases** - List of all patient cases
- **Case Detail View** - Comprehensive case information
- **Case Status Tracking** - Real-time status updates
- **Case History** - Complete case activity history
- **Case Comments** - Communication on cases
- **Case Documents** - All documents related to a case
- **Case Timeline** - Visual journey timeline
- **Case Care Plan** - Treatment care plan details
- **Case Status Updates** - Status change notifications

### Quotes & Pricing
- **Quotes Received** - All quotes for patient cases
- **Quote Detail View** - Detailed quote information
- **Quote Comparison** - Compare multiple quotes side-by-side
- **Quote Acceptance** - Accept a quote
- **Quote Rejection** - Reject a quote with reason
- **Quote Negotiation** - Request quote modifications
- **Quote PDF Download** - Download quote as PDF
- **Payment Initiation** - Start payment process from quote
- **Quote Revision Requests** - Request changes to quotes

### Payments
- **Payment Dashboard** - Overview of all payments
- **Payment History** - Complete payment transaction history
- **Payment Installments** - View and manage payment plans
- **Payment Reminders** - Automated payment reminders
- **Payment Initiation** - Start new payment
- **Payment Verification** - Verify payment status
- **Invoice Generation** - Download payment invoices
- **Refund Requests** - Request refunds
- **Payment Methods** - Multiple payment gateway support (Razorpay)

### Appointments
- **Appointment Scheduling** - Book appointments
- **Appointment Calendar** - View appointments in calendar
- **Available Time Slots** - Browse available appointment slots
- **Appointment Confirmation** - Confirm appointments
- **Appointment Rescheduling** - Reschedule appointments
- **Appointment Cancellation** - Cancel appointments
- **Appointment Reminders** - Automated reminders
- **Follow-up Appointments** - Schedule follow-ups
- **Appointment Notes** - Add notes to appointments
- **Appointment Archive** - View past appointments

### Documents
- **Document Library** - All patient documents
- **Document Upload** - Upload new documents
- **Document Download** - Download individual documents
- **Document ZIP Download** - Download all case documents as ZIP
- **Document Versions** - View document version history
- **Document Requests** - Request specific documents
- **Document Expiry Tracking** - Track document expiration dates
- **Document Sharing** - Share documents securely

### Patient Journey
- **Journey Timeline** - Visual patient journey tracking
- **Journey Milestones** - Key milestones in treatment journey
- **Journey Progress** - Track progress through journey stages
- **Journey Templates** - Predefined journey templates

### Travel Coordination
- **Travel Requests** - Request travel assistance
- **Travel Plans** - View travel arrangements
- **Travel Documents** - Travel-related documents
- **Hotel Recommendations** - Recommended hotels
- **Visa Assistance** - Visa support information
- **Flight Coordination** - Flight booking assistance

### Communication
- **Messages** - Direct messaging with hospital/admin
- **Message Search** - Search message history
- **Message Attachments** - Send files via messages
- **Video Consultations** - Schedule and join video calls
- **Voice Messages** - Send voice messages
- **WhatsApp Integration** - WhatsApp messaging support
- **Message Notifications** - Real-time message alerts
- **Message Summary** - AI-generated message summaries
- **Push Notifications** - Mobile push notifications

### Post-Treatment
- **Post-Treatment Dashboard** - Post-treatment overview
- **Case Closure** - Finalize completed cases
- **Feedback Submission** - Submit treatment feedback
- **Testimonials** - Submit patient testimonials
- **Insurance Claims** - Submit insurance claims
- **Tax Documents** - Access tax-related documents
- **Medical Record Archives** - Access archived records
- **Revisit Planning** - Plan future visits

### Surveys & Feedback
- **Survey Dashboard** - View available surveys
- **Survey Completion** - Complete patient surveys
- **NPS Surveys** - Net Promoter Score surveys
- **Feedback Forms** - Submit feedback forms
- **Survey History** - View completed surveys

### Notifications
- **Notification Center** - Centralized notification hub
- **Notification Preferences** - Customize notification settings
- **Push Notifications** - Mobile push notification support
- **Email Notifications** - Email notification preferences
- **Real-time Notifications** - Live notification updates

### Analytics
- **Patient Analytics** - Personal analytics dashboard
- **Treatment Analytics** - Treatment-specific insights
- **Cost Analytics** - Payment and cost analysis

### Profile
- **Profile Management** - Update personal information
- **Medical History** - Manage medical history
- **Emergency Contacts** - Manage emergency contacts
- **Preferences** - Set user preferences

---

## Hospital Portal Features

### Dashboard
- **Hospital Dashboard** - Comprehensive hospital overview
- **Key Metrics** - Cases, leads, quotes, revenue, NPS, capacity
- **Quick Actions** - Fast access to common tasks
- **Recent Activity** - Latest hospital activities
- **Feature Sections** - Access to all hospital features
- **Performance Stats** - Hospital performance metrics

### Case Management
- **Cases Dashboard** - All hospital cases
- **Case Detail View** - Comprehensive case information
- **Case Assignment** - Assign cases to doctors/staff
- **Case Timeline** - Visual case timeline
- **Case Documents** - Manage case documents
- **Case Messages** - Communication on cases
- **Case Quotes** - Quotes for cases
- **Bulk Case Operations** - Bulk case management

### Lead Management
- **Leads Dashboard** - All hospital leads
- **Lead Detail View** - Comprehensive lead information
- **Lead Scoring** - Automated lead scoring
- **Lead Activity Tracking** - Track all lead activities
- **Lead Follow-ups** - Manage follow-up tasks
- **Lead Conversion** - Convert leads to cases
- **Lead Statistics** - Lead performance metrics
- **Lead Temperature** - Hot/warm/cold lead classification

### Quote Management
- **Quotes Dashboard** - All hospital quotes
- **Quote Creation** - Create new quotes
- **Quote Templates** - Reusable quote templates
- **Quote Template Packages** - Predefined quote packages
- **Quote Generation** - Generate quotes from templates
- **Quote Comparison** - Compare quotes side-by-side
- **Quote Recommendations** - AI-powered quote suggestions
- **Quote Statistics** - Quote performance metrics
- **Quote Negotiation** - Handle quote negotiations

### Pricing Management
- **Dynamic Pricing** - Configure pricing rules
- **Currency Management** - Multi-currency support
- **Geo-Pricing** - Location-based pricing
- **Loyalty Discounts** - Configure loyalty programs
- **Pricing Rules** - Set pricing automation rules
- **Price Optimization Alerts** - Pricing recommendations

### Appointment Management
- **Appointment Calendar** - Hospital appointment calendar
- **Time Slot Management** - Manage available time slots
- **Appointment Booking** - Book appointments
- **Appointment Confirmation** - Confirm appointments
- **Appointment Rescheduling** - Reschedule appointments

### Capacity Management
- **Capacity Dashboard** - Hospital capacity overview
- **Capacity Planning** - Plan resource capacity
- **Capacity Alerts** - Capacity threshold alerts
- **Waitlist Management** - Manage patient waitlists
- **Resource Booking** - Book hospital resources
- **Availability Management** - Manage hospital availability

### Medical Team
- **Team Dashboard** - Medical team overview
- **Doctor Management** - Add/edit doctor profiles
- **Doctor Availability** - Manage doctor schedules
- **Doctor Assignment** - Assign doctors to cases
- **Surgeon Management** - Manage surgeon profiles
- **Staff Management** - Manage hospital staff
- **Team Activity** - Track team activities
- **Team Collaboration** - Internal team collaboration
- **Team Tasks** - Assign and track team tasks
- **Team Notes** - Internal team notes

### Documents
- **Document Management** - Hospital document library
- **Document Templates** - Create document templates
- **Document Generation** - Auto-generate documents
- **Document Requests** - Manage document requests
- **Document Checklists** - Document requirement checklists
- **Bulk Document Operations** - Bulk document management

### Communication
- **Communication Hub** - Centralized communication
- **Message Templates** - Predefined message templates
- **Auto-Reply Rules** - Automated response rules
- **Communication Automation** - Automated communication workflows
- **Video Consultations** - Schedule video calls
- **Message Management** - All hospital messages
- **Message Export** - Export message history

### Finance
- **Finance Dashboard** - Financial overview
- **Payment Management** - Track all payments
- **Payment Receipts** - Generate payment receipts
- **Refund Management** - Process refunds
- **Commission Records** - Track commissions
- **Financial Summary** - Financial reports
- **Revenue Analytics** - Revenue analysis

### Quality & Certifications
- **Quality Dashboard** - Quality metrics overview
- **Certifications** - Manage hospital certifications
- **Quality Metrics** - Track quality KPIs
- **Before/After Gallery** - Treatment result gallery
- **Medical Staff Credentials** - Staff credential management
- **Testimonials Management** - Manage patient testimonials

### Analytics
- **Analytics Dashboard** - Hospital analytics overview
- **Detailed Analytics** - Deep-dive analytics
- **Performance Reports** - Generate performance reports
- **Export Analytics** - Export analytics data
- **Custom Reports** - Create custom reports

### Intelligence
- **Competitor Intelligence** - Track competitor hospitals
- **Competitor Pricing** - Monitor competitor prices
- **Win/Loss Analysis** - Analyze won/lost cases
- **Market Differentiators** - Identify market advantages
- **Competitor News** - Track competitor updates
- **Intelligence Statistics** - Intelligence metrics

### Surveys & NPS
- **Survey Management** - Create and manage surveys
- **Survey Templates** - Reusable survey templates
- **Survey Analytics** - Survey response analytics
- **NPS Tracking** - Net Promoter Score tracking
- **Action Items** - Survey-based action items

### Travel Coordination
- **Travel Requests** - Manage travel requests
- **Travel Coordination** - Coordinate patient travel
- **Hotel Recommendations** - Recommend hotels
- **Travel Plans** - Manage travel arrangements

### Notifications
- **Notification Management** - Hospital notifications
- **Notification Preferences** - Customize notifications
- **Push Subscriptions** - Manage push notifications

### Settings
- **Hospital Profile** - Update hospital information
- **Settings Management** - Configure hospital settings
- **Integration Settings** - Manage integrations

### Audit & Compliance
- **Audit Logs** - Track all hospital activities
- **Compliance Tracking** - Monitor compliance

---

## Admin Portal Features

### Dashboard
- **Admin Dashboard** - Comprehensive admin overview
- **KPI Dashboard** - Key performance indicators
- **Widget Management** - Customizable dashboard widgets
- **Activity Stream** - Real-time activity feed
- **Alerts** - System alerts and notifications
- **Charts & Graphs** - Visual data representation
- **Comparison Views** - Compare metrics over time
- **Export Dashboard** - Export dashboard data

### Case Management
- **Cases Dashboard** - All platform cases
- **Case Detail View** - Comprehensive case information
- **Case Creation** - Create new cases
- **Case Assignment** - Assign cases to staff/hospitals
- **Case Status Management** - Update case statuses
- **Case History** - Complete case activity history
- **Case Notes** - Internal case notes
- **Case Tasks** - Assign and track case tasks
- **Case Documents** - Manage case documents
- **Case Payments** - Track case payments
- **Case Quotes** - Manage case quotes
- **Case Hospitals** - Assign hospitals to cases
- **Case Medical Records** - Medical record management
- **Bulk Case Operations** - Bulk case management
- **Case Export** - Export case data

### Patient Management
- **Patients Dashboard** - All platform patients
- **Patient Detail View** - Comprehensive patient information
- **Patient Creation** - Create new patient records
- **Patient Analytics** - Patient analytics and insights
- **Patient Search** - Advanced patient search
- **Patient Filtering** - Filter patients by various criteria
- **Patient Export** - Export patient data

### Lead Management
- **Leads Dashboard** - All platform leads
- **Lead Detail View** - Comprehensive lead information
- **Lead Creation** - Create new leads
- **Lead Scoring** - Automated lead scoring
- **Lead Activity Tracking** - Track all lead activities
- **Lead Follow-ups** - Manage follow-up tasks
- **Lead Conversion** - Convert leads to cases
- **Lead Statistics** - Lead performance metrics
- **Lead Filtering** - Filter leads by status, temperature, priority

### Hospital Management
- **Hospitals Dashboard** - All partner hospitals
- **Hospital Detail View** - Comprehensive hospital information
- **Hospital Creation** - Add new hospitals
- **Hospital Registrations** - Approve/reject hospital registrations
- **Hospital Members** - Manage hospital team members
- **Bulk Hospital Operations** - Bulk hospital management
- **Hospital Settings** - Configure hospital settings

### Quote Management
- **Quotes Dashboard** - All platform quotes
- **Quote Templates** - Create and manage quote templates
- **Quote Template Versions** - Version control for templates
- **Quote Packages** - Manage quote packages
- **Comparative Quotes** - Compare quotes side-by-side
- **Quote Statistics** - Quote performance metrics

### Document Management
- **Documents Dashboard** - All platform documents
- **Document Templates** - Create document templates
- **Document Requests** - Manage document requests
- **Document Generation** - Auto-generate documents
- **Document Checklists** - Document requirement checklists

### Finance Management
- **Finance Dashboard** - Financial overview
- **Payment Tracking** - Track all payments
- **Payment Analytics** - Payment analysis
- **Refund Management** - Process refunds
- **Invoice Management** - Generate and manage invoices
- **Financial Reports** - Generate financial reports

### Appointment Management
- **Appointments Dashboard** - All platform appointments
- **Time Slot Management** - Manage available time slots
- **Appointment Scheduling** - Schedule appointments
- **Appointment Calendar** - View appointments in calendar

### Calendar & Availability
- **Calendar Dashboard** - Platform-wide calendar
- **Availability Management** - Manage hospital/doctor availability
- **Booking Management** - Manage bookings

### Capacity Planning
- **Capacity Dashboard** - Platform capacity overview
- **Capacity Planning** - Plan resource capacity
- **Capacity Alerts** - Capacity threshold alerts

### Pricing & Currency
- **Pricing Dashboard** - Pricing overview
- **Currency Management** - Multi-currency support
- **Currency Rates** - Manage exchange rates
- **Currency Conversion Logs** - Track conversions
- **Geo-Pricing** - Location-based pricing
- **Pricing Rules** - Set pricing automation rules

### Communication
- **Communication Hub** - Centralized communication
- **Message Templates** - Predefined message templates
- **Communication Automation** - Automated workflows

### Marketing
- **Marketing Dashboard** - Marketing overview
- **Campaign Management** - Create and manage campaigns
- **Campaign Logs** - Track campaign performance
- **Blog Management** - Manage blog posts
- **Content Management** - CMS functionality

### CMS (Content Management System)
- **CMS Dashboard** - Content management overview
- **Blog Posts** - Create and manage blog posts
- **Destinations** - Manage destination content
- **Hospitals** - Manage hospital content
- **Treatments** - Manage treatment content
- **Static Pages** - Manage static pages
- **FAQs** - Manage frequently asked questions

### Analytics
- **Analytics Dashboard** - Platform analytics overview
- **Advanced Analytics** - Deep-dive analytics
- **Custom Reports** - Create custom reports
- **Data Export** - Export analytics data

### Intelligence
- **Competitor Intelligence** - Track competitor hospitals
- **Competitor Pricing** - Monitor competitor prices
- **Win/Loss Analysis** - Analyze won/lost cases
- **Market Differentiators** - Identify market advantages

### Journey Management
- **Journey Dashboard** - Patient journey overview
- **Journey Templates** - Create journey templates
- **Journey Milestones** - Manage journey milestones

### Travel Coordination
- **Travel Dashboard** - Travel coordination overview
- **Travel Requests** - Manage travel requests
- **Travel Coordination** - Coordinate patient travel

### Surveys & NPS
- **Surveys Dashboard** - Survey management
- **Survey Templates** - Create survey templates
- **Survey Analytics** - Survey response analytics
- **NPS Tracking** - Net Promoter Score tracking

### Quality Management
- **Quality Dashboard** - Quality metrics overview
- **Quality Metrics** - Track quality KPIs
- **Certifications** - Manage certifications

### Team Management
- **Team Dashboard** - Team overview
- **Medical Team** - Manage medical team
- **Team Collaboration** - Internal collaboration tools
- **Team Tasks** - Assign and track tasks
- **Team Notes** - Internal notes
- **Staff Management** - Manage staff members
- **Staff Activity** - Track staff activities
- **Staff Performance** - Performance metrics
- **Staff Workload** - Workload distribution

### Operations
- **Operations Dashboard** - Operations overview
- **Operations Metrics** - Track operational KPIs
- **Integrations Management** - Manage system integrations

### Integrations
- **Integrations Dashboard** - Integration overview
- **Integration Settings** - Configure integrations
- **Integration Testing** - Test integrations
- **Webhook Management** - Manage webhook endpoints

### Notifications
- **Notifications Dashboard** - Notification management
- **Notification Preferences** - Configure notifications
- **Push Notifications** - Manage push notifications

### Users & Roles
- **Users Dashboard** - User management
- **User Creation** - Create new users
- **Role Management** - Manage user roles
- **Permission Management** - Configure permissions

### Settings
- **Settings Dashboard** - Platform settings
- **System Settings** - Configure system settings
- **Integration Settings** - Manage integrations

### Audit & Compliance
- **Audit Logs** - Track all platform activities
- **Compliance Tracking** - Monitor compliance

### Testimonials
- **Testimonials Dashboard** - Testimonial management
- **Video Testimonials** - Manage video testimonials
- **Testimonial Approval** - Approve/reject testimonials
- **Featured Testimonials** - Feature testimonials

---

## Core System Features

### Internationalization (i18n)
- **Multi-Language Support** - 6 languages: English, Hindi, Arabic, Russian, Spanish, French
- **RTL Support** - Right-to-left language support (Arabic)
- **Auto-Detection** - Automatic language detection
- **Language Switcher** - Easy language switching
- **Currency Support** - Multi-currency display (USD, INR, AED, RUB, EUR)
- **Translation Management** - Dynamic translation loading

### File Storage
- **MinIO Integration** - Object storage for files
- **File Upload** - Secure file upload system
- **File Download** - Secure file download
- **Image Upload** - Image upload and processing
- **Document Storage** - Document management system
- **File Versioning** - File version control

### Real-time Features
- **WebSocket Support** - Real-time communication
- **Socket.IO Integration** - Real-time event handling
- **Live Notifications** - Real-time notification delivery
- **Activity Streams** - Real-time activity feeds
- **Live Chat** - Real-time messaging

### Security
- **NextAuth.js** - Secure authentication
- **Password Hashing** - bcrypt password hashing
- **Session Management** - Secure session handling
- **CSRF Protection** - Cross-site request forgery protection
- **XSS Protection** - Cross-site scripting protection
- **Role-Based Access Control** - RBAC implementation
- **Audit Logging** - Comprehensive audit trails

### API & Integrations
- **RESTful API** - Comprehensive REST API
- **Payment Gateway** - Razorpay integration
- **Email Service** - Nodemailer email service
- **SMS Service** - Twilio SMS integration
- **WhatsApp Integration** - WhatsApp messaging
- **Google APIs** - Google services integration
- **Webhook Support** - Webhook endpoints

### Search & Filtering
- **Global Search** - Search across platform
- **Advanced Filtering** - Multi-criteria filtering
- **Search API** - Search functionality API

### Reporting & Analytics
- **Data Export** - Export data in various formats (Excel, PDF, CSV)
- **Report Generation** - Automated report generation
- **Analytics Dashboard** - Comprehensive analytics
- **Custom Reports** - Create custom reports

### Automation
- **Communication Automation** - Automated communication workflows
- **Auto-Reply Rules** - Automated response rules
- **Automation Execution Logs** - Track automation runs
- **Scheduled Tasks** - Automated scheduled tasks

### Mobile Support
- **PWA Support** - Progressive Web App functionality
- **Responsive Design** - Mobile-responsive UI
- **Push Notifications** - Mobile push notifications
- **Offline Support** - Offline functionality

---

## Database Models & Entities

### User Management (110+ Models)
1. **User** - Base user model
2. **Account** - OAuth accounts
3. **Session** - User sessions
4. **VerificationToken** - Email verification tokens
5. **Patient** - Patient profiles
6. **HospitalUser** - Hospital staff users

### Case Management
7. **Case** - Medical cases
8. **CaseReview** - Case reviews
9. **CaseClosure** - Case closure records
10. **CaseNote** - Case notes
11. **InternalNote** - Internal notes
12. **CaseTask** - Case tasks
13. **CaseHistory** - Case activity history
14. **CaseHospitalAssignment** - Hospital assignments
15. **MedicalRecordArchive** - Archived medical records

### Patient Experience
16. **PatientTestimonial** - Patient testimonials
17. **RevisitPlan** - Future visit plans
18. **InsuranceClaim** - Insurance claims
19. **TaxDocument** - Tax documents

### Appointments
20. **Appointment** - Appointments
21. **AvailableTimeSlot** - Available time slots

### Travel
22. **TravelPlan** - Travel plans
23. **TravelRequest** - Travel requests
24. **TravelCoordination** - Travel coordination
25. **RecommendedHotel** - Hotel recommendations

### Communication
26. **Message** - Messages
27. **MessageTemplate** - Message templates
28. **CommunicationAutomation** - Communication automation
29. **AutomationExecutionLog** - Automation logs
30. **AutoReplyRule** - Auto-reply rules
31. **VideoConsultation** - Video consultations
32. **ChatConversation** - Chat conversations
33. **ChatMessage** - Chat messages
34. **ChatParticipant** - Chat participants
35. **QuickReply** - Quick reply templates

### Documents
36. **Document** - Documents
37. **DocumentTemplate** - Document templates
38. **GeneratedDocument** - Generated documents
39. **DocumentRequest** - Document requests
40. **DocumentChecklist** - Document checklists

### Capacity & Scheduling
41. **TreatmentCapacity** - Treatment capacity
42. **WaitlistEntry** - Waitlist entries
43. **HospitalAvailability** - Hospital availability
44. **ResourceBooking** - Resource bookings

### Patient Journey
45. **PatientJourneyMilestone** - Journey milestones
46. **JourneyTemplate** - Journey templates
47. **CapacityAlert** - Capacity alerts

### Quotes & Pricing
48. **Quote** - Quotes
49. **QuoteTemplate** - Quote templates
50. **QuoteTemplateVersion** - Template versions
51. **QuotePackage** - Quote packages
52. **QuoteRecommendation** - Quote recommendations
53. **PriceOptimizationAlert** - Pricing alerts

### Payments
54. **Payment** - Payments
55. **PaymentReminder** - Payment reminders
56. **Invoice** - Invoices
57. **Refund** - Refunds
58. **CommissionRecord** - Commission records
59. **FinancialSummary** - Financial summaries

### Pricing
60. **PricingRule** - Pricing rules
61. **CurrencyRate** - Currency exchange rates
62. **CurrencyConversionLog** - Conversion logs
63. **GeoPricing** - Geographic pricing
64. **LoyaltyDiscount** - Loyalty discounts

### Medical Team
65. **Doctor** - Doctors
66. **DoctorAvailability** - Doctor availability
67. **DoctorTestimonial** - Doctor testimonials
68. **Surgeon** - Surgeons
69. **MedicalStaffCredential** - Staff credentials

### Quality & Certifications
70. **Certification** - Certifications
71. **QualityMetric** - Quality metrics
72. **Testimonial** - Testimonials
73. **BeforeAfterGallery** - Before/after gallery
74. **VideoTestimonial** - Video testimonials

### Intelligence
75. **CompetitorHospital** - Competitor hospitals
76. **CompetitorPricing** - Competitor pricing
77. **WinLossRecord** - Win/loss records
78. **CompetitorNews** - Competitor news
79. **MarketDifferentiator** - Market differentiators

### Surveys
80. **SurveyTemplate** - Survey templates
81. **Survey** - Surveys
82. **SurveyResponse** - Survey responses
83. **SurveyActionItem** - Action items
84. **NPSRecord** - NPS records

### Marketing
85. **Campaign** - Marketing campaigns
86. **CampaignLog** - Campaign logs

### Leads
87. **HospitalLead** - Hospital leads
88. **Lead** - General leads
89. **LeadActivity** - Lead activities
90. **FollowUpTask** - Follow-up tasks
91. **Referral** - Referrals

### Content Management
92. **Treatment** - Treatments
93. **Destination** - Destinations
94. **Hospital** - Hospitals
95. **BlogPost** - Blog posts
96. **FAQ** - FAQs
97. **StaticPage** - Static pages

### Analytics
98. **PageView** - Page views
99. **ActivityEvent** - Activity events
100. **SocialProofMetric** - Social proof metrics
101. **TrustBadge** - Trust badges

### System
102. **Notification** - Notifications
103. **NotificationPreference** - Notification preferences
104. **PushSubscription** - Push subscriptions
105. **WebhookEndpoint** - Webhook endpoints
106. **IntegrationSettings** - Integration settings
107. **AuditLog** - Audit logs

---

## Technical Infrastructure

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **CSS Modules** - Component-scoped styles
- **Lucide React** - Icon library
- **Recharts** - Chart library
- **React Hot Toast** - Toast notifications
- **dnd-kit** - Drag and drop functionality

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Database ORM
- **PostgreSQL** - Primary database
- **NextAuth.js** - Authentication library
- **bcryptjs** - Password hashing
- **otplib** - OTP generation

### Storage
- **MinIO** - Object storage
- **File System** - Local file storage

### Communication
- **Nodemailer** - Email service
- **Twilio** - SMS service
- **Socket.IO** - WebSocket communication
- **Resend** - Email API

### Payments
- **Razorpay** - Payment gateway

### Utilities
- **date-fns** - Date manipulation
- **uuid** - UUID generation
- **axios** - HTTP client
- **jsPDF** - PDF generation
- **html2canvas** - HTML to canvas
- **jszip** - ZIP file creation
- **xlsx** - Excel file handling
- **qrcode** - QR code generation
- **tesseract.js** - OCR functionality
- **peerjs** - WebRTC peer connections

### Development Tools
- **ESLint** - Code linting
- **TypeScript** - Type checking
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

### Deployment
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **PM2** - Process manager
- **Nginx** - Web server/reverse proxy

---

## Summary Statistics

- **Total Pages**: 100+ pages
- **Total API Routes**: 400+ API endpoints
- **Database Models**: 110+ models
- **Supported Languages**: 6 languages
- **User Roles**: 4 roles (SUPER_ADMIN, STAFF, HOSPITAL, PATIENT)
- **Payment Gateways**: 1 (Razorpay)
- **Storage Solutions**: MinIO + File System
- **Communication Channels**: Email, SMS, WhatsApp, In-app messaging, Video calls

---

*Last Updated: Based on current codebase analysis*
*This document represents all features implemented in the AstraVeda Medical Tourism Platform*

