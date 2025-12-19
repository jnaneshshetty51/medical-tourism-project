-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT,
    "emailVerified" DATETIME,
    "image" TEXT,
    "password" TEXT,
    "role" TEXT NOT NULL DEFAULT 'PATIENT',
    "phone" TEXT,
    "dateOfBirth" DATETIME,
    "gender" TEXT,
    "country" TEXT,
    "city" TEXT,
    "address" TEXT,
    "emergencyContact" TEXT,
    "emergencyPhone" TEXT,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "twoFactorSecret" TEXT,
    "profileCompleted" BOOLEAN NOT NULL DEFAULT false,
    "notificationPreferences" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "referralCode" TEXT
);

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" DATETIME NOT NULL,
    CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Patient" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "age" INTEGER,
    "gender" TEXT,
    "phone" TEXT,
    "city" TEXT,
    "country" TEXT,
    "medicalHistory" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Patient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Case" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "source" TEXT,
    "patientId" TEXT NOT NULL,
    "assignedToId" TEXT,
    "treatmentType" TEXT,
    "destinationCity" TEXT,
    "medicalInfo" TEXT,
    "documents" TEXT,
    "internalNotes" TEXT,
    "hospitalResponseDueAt" DATETIME,
    "treatmentTimeline" TEXT,
    "preTreatmentChecklist" TEXT,
    "admissionGuide" TEXT,
    "postTreatmentCare" TEXT,
    "followUpSchedule" TEXT,
    "medicationPlan" TEXT,
    "recoveryProgress" TEXT,
    "dischargeSummary" TEXT,
    "testResults" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Case_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Case_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CaseReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "ratingHospital" INTEGER NOT NULL,
    "ratingService" INTEGER NOT NULL,
    "comment" TEXT,
    "wouldRecommend" BOOLEAN NOT NULL DEFAULT true,
    "consentToPublish" BOOLEAN NOT NULL DEFAULT false,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CaseReview_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PatientTestimonial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "story" TEXT NOT NULL,
    "mediaUrl" TEXT,
    "consentToPublish" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PatientTestimonial_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PatientTestimonial_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CaseClosure" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "summary" TEXT,
    "documents" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "closedAt" DATETIME,
    "closedBy" TEXT,
    "patientAcknowledged" BOOLEAN NOT NULL DEFAULT false,
    "acknowledgedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CaseClosure_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MedicalRecordArchive" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "documentUrl" TEXT,
    "category" TEXT,
    "retentionPeriod" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MedicalRecordArchive_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RevisitPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "preferredDate" DATETIME,
    "notes" TEXT,
    "travelNeeds" TEXT,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "RevisitPlan_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InsuranceClaim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "providerName" TEXT,
    "policyNumber" TEXT,
    "claimNumber" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "amountClaimed" REAL,
    "amountApproved" REAL,
    "contactEmail" TEXT,
    "documents" TEXT,
    "notes" TEXT,
    "submittedAt" DATETIME,
    "updatedBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InsuranceClaim_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TaxDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "fiscalYear" TEXT NOT NULL,
    "documentUrl" TEXT,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "requestedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fulfilledAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TaxDocument_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Appointment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "date" DATETIME NOT NULL,
    "duration" INTEGER NOT NULL DEFAULT 30,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "attendees" TEXT,
    "meetingLink" TEXT,
    "videoCallProvider" TEXT,
    "preAppointmentNotes" TEXT,
    "postAppointmentNotes" TEXT,
    "parentAppointmentId" TEXT,
    "timeSlotId" TEXT,
    "reminder24hSent" BOOLEAN NOT NULL DEFAULT false,
    "reminder1hSent" BOOLEAN NOT NULL DEFAULT false,
    "confirmationSent" BOOLEAN NOT NULL DEFAULT false,
    "cancelledAt" DATETIME,
    "cancellationReason" TEXT,
    "cancelledBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Appointment_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Appointment_parentAppointmentId_fkey" FOREIGN KEY ("parentAppointmentId") REFERENCES "Appointment" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Appointment_timeSlotId_fkey" FOREIGN KEY ("timeSlotId") REFERENCES "AvailableTimeSlot" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AvailableTimeSlot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "staffId" TEXT,
    "date" DATETIME NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "duration" INTEGER NOT NULL DEFAULT 30,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TravelPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "visaStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "visaNotes" TEXT,
    "visaChecklist" TEXT,
    "flightStatus" TEXT NOT NULL DEFAULT 'NOT_BOOKED',
    "flightDetails" TEXT,
    "hotelStatus" TEXT NOT NULL DEFAULT 'NOT_BOOKED',
    "hotelDetails" TEXT,
    "airportPickupStatus" TEXT NOT NULL DEFAULT 'NOT_SCHEDULED',
    "airportPickupDetails" TEXT,
    "travelDocuments" TEXT,
    "itinerary" TEXT,
    "emergencyContacts" TEXT,
    "insuranceOptions" TEXT,
    "localGuideInfo" TEXT,
    "currencyPreference" TEXT NOT NULL DEFAULT 'USD',
    "currencyNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TravelPlan_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TravelRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "travelPlanId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "details" TEXT,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "resolutionNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TravelRequest_travelPlanId_fkey" FOREIGN KEY ("travelPlanId") REFERENCES "TravelPlan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "parentId" TEXT,
    "attachments" TEXT,
    "voiceUrl" TEXT,
    "voiceDuration" INTEGER,
    "videoCallLink" TEXT,
    "videoCallProvider" TEXT,
    "type" TEXT NOT NULL DEFAULT 'TEXT',
    "whatsappMessageId" TEXT,
    "sentViaWhatsApp" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Message_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Message_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Message" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "size" INTEGER,
    "category" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isLatest" BOOLEAN NOT NULL DEFAULT true,
    "uploadedBy" TEXT,
    "expiresAt" DATETIME,
    "expiryWarningSent" BOOLEAN NOT NULL DEFAULT false,
    "shareToken" TEXT,
    "shareExpires" DATETIME,
    "scope" TEXT NOT NULL DEFAULT 'GENERAL',
    "visibleToAdmin" BOOLEAN NOT NULL DEFAULT true,
    "visibleToPatient" BOOLEAN NOT NULL DEFAULT false,
    "visibleToHospital" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Document_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocumentTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "variables" TEXT,
    "header" TEXT,
    "footer" TEXT,
    "styles" TEXT,
    "pageSize" TEXT NOT NULL DEFAULT 'A4',
    "orientation" TEXT NOT NULL DEFAULT 'portrait',
    "requiresSignature" BOOLEAN NOT NULL DEFAULT false,
    "signatureFields" TEXT,
    "version" TEXT NOT NULL DEFAULT '1.0',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "lastUsedAt" DATETIME,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DocumentTemplate_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GeneratedDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT,
    "hospitalId" TEXT NOT NULL,
    "caseId" TEXT,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "htmlContent" TEXT NOT NULL,
    "pdfUrl" TEXT,
    "variableData" TEXT,
    "status" TEXT NOT NULL DEFAULT 'GENERATED',
    "signatures" TEXT,
    "generatedBy" TEXT NOT NULL,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GeneratedDocument_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "DocumentTemplate" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GeneratedDocument_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GeneratedDocument_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MessageTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "emailSubject" TEXT,
    "emailBody" TEXT,
    "smsContent" TEXT,
    "whatsappContent" TEXT,
    "variables" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "canSchedule" BOOLEAN NOT NULL DEFAULT true,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "lastUsedAt" DATETIME,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MessageTemplate_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunicationAutomation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "triggerType" TEXT NOT NULL,
    "triggerCondition" TEXT,
    "triggerOffset" INTEGER,
    "triggerOffsetUnit" TEXT,
    "templateId" TEXT,
    "sendEmail" BOOLEAN NOT NULL DEFAULT true,
    "sendSMS" BOOLEAN NOT NULL DEFAULT false,
    "sendWhatsApp" BOOLEAN NOT NULL DEFAULT false,
    "sendInApp" BOOLEAN NOT NULL DEFAULT true,
    "targetRecipient" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "executionCount" INTEGER NOT NULL DEFAULT 0,
    "lastExecutedAt" DATETIME,
    "maxRetries" INTEGER NOT NULL DEFAULT 3,
    "retryOnFailure" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CommunicationAutomation_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunicationAutomation_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "MessageTemplate" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AutomationExecutionLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "automationId" TEXT NOT NULL,
    "caseId" TEXT,
    "recipientId" TEXT,
    "status" TEXT NOT NULL,
    "channels" TEXT,
    "messagesSent" TEXT,
    "error" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "executedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AutomationExecutionLog_automationId_fkey" FOREIGN KEY ("automationId") REFERENCES "CommunicationAutomation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VideoConsultation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "caseId" TEXT,
    "patientId" TEXT NOT NULL,
    "doctorId" TEXT,
    "scheduledAt" DATETIME NOT NULL,
    "duration" INTEGER NOT NULL DEFAULT 30,
    "meetingLink" TEXT,
    "meetingId" TEXT,
    "provider" TEXT NOT NULL DEFAULT 'JITSI',
    "password" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "preConsultNotes" TEXT,
    "postConsultNotes" TEXT,
    "reminder24hSent" BOOLEAN NOT NULL DEFAULT false,
    "reminder1hSent" BOOLEAN NOT NULL DEFAULT false,
    "recordingUrl" TEXT,
    "recordingConsent" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VideoConsultation_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "VideoConsultation_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AutoReplyRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "keywords" TEXT NOT NULL,
    "replyMessage" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "maxUsagePerCase" INTEGER,
    "cooldownMinutes" INTEGER NOT NULL DEFAULT 60,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "lastUsedAt" DATETIME,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AutoReplyRule_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TreatmentCapacity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "treatmentType" TEXT NOT NULL,
    "specialization" TEXT,
    "monthlyCapacity" INTEGER NOT NULL,
    "weeklyCapacity" INTEGER,
    "dailyCapacity" INTEGER,
    "bedDays" INTEGER,
    "orHours" INTEGER,
    "surgeonHours" INTEGER,
    "currentMonth" INTEGER NOT NULL DEFAULT 0,
    "currentWeek" INTEGER NOT NULL DEFAULT 0,
    "alertThreshold" INTEGER NOT NULL DEFAULT 80,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TreatmentCapacity_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WaitlistEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "caseId" TEXT,
    "treatmentType" TEXT NOT NULL,
    "preferredDate" DATETIME,
    "urgency" TEXT NOT NULL DEFAULT 'NORMAL',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'WAITING',
    "position" INTEGER,
    "estimatedWait" INTEGER,
    "offeredAt" DATETIME,
    "offerExpiresAt" DATETIME,
    "resolvedAt" DATETIME,
    "resolvedBy" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "WaitlistEntry_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WaitlistEntry_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WaitlistEntry_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PatientJourneyMilestone" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "expectedDate" DATETIME,
    "actualDate" DATETIME,
    "completedAt" DATETIME,
    "isDelayed" BOOLEAN NOT NULL DEFAULT false,
    "delayDays" INTEGER,
    "delayReason" TEXT,
    "dependsOn" TEXT,
    "isCritical" BOOLEAN NOT NULL DEFAULT false,
    "progressPercent" INTEGER NOT NULL DEFAULT 0,
    "assignedTo" TEXT,
    "nextActions" TEXT,
    "reminderSent" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "color" TEXT,
    "icon" TEXT,
    "metadata" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PatientJourneyMilestone_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "JourneyTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "treatmentType" TEXT NOT NULL,
    "milestones" TEXT NOT NULL,
    "totalDuration" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "JourneyTemplate_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CapacityAlert" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "alertType" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "resourceType" TEXT,
    "resourceId" TEXT,
    "currentUsage" REAL,
    "capacityLimit" REAL,
    "utilizationPct" REAL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "acknowledgedBy" TEXT,
    "acknowledgedAt" DATETIME,
    "resolvedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CapacityAlert_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocumentRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "requestedBy" TEXT NOT NULL,
    "requestedFrom" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "description" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "approvalStatus" TEXT DEFAULT 'PENDING',
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "rejectionReason" TEXT,
    "verificationStatus" TEXT DEFAULT 'NOT_VERIFIED',
    "verifiedBy" TEXT,
    "verifiedAt" DATETIME,
    "expiryDate" DATETIME,
    "expiryAlertSent" BOOLEAN NOT NULL DEFAULT false,
    "reminderCount" INTEGER NOT NULL DEFAULT 0,
    "lastReminderSent" DATETIME,
    "autoReminderEnabled" BOOLEAN NOT NULL DEFAULT true,
    "reminderFrequency" INTEGER NOT NULL DEFAULT 3,
    "fulfilledBy" TEXT,
    "fulfilledAt" DATETIME,
    "fulfilledDocumentId" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DocumentRequest_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DocumentRequest_fulfilledDocumentId_fkey" FOREIGN KEY ("fulfilledDocumentId") REFERENCES "Document" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocumentChecklist" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "treatmentType" TEXT,
    "items" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DocumentChecklist_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CaseNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CaseNote_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InternalNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT,
    "hospitalId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "noteType" TEXT NOT NULL DEFAULT 'GENERAL',
    "isInternal" BOOLEAN NOT NULL DEFAULT true,
    "visibleToRoles" TEXT,
    "mentions" TEXT,
    "attachments" TEXT,
    "parentNoteId" TEXT,
    "reactions" TEXT,
    "readBy" TEXT,
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "isHandover" BOOLEAN NOT NULL DEFAULT false,
    "handoverFrom" TEXT,
    "handoverTo" TEXT,
    "authorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InternalNote_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InternalNote_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InternalNote_parentNoteId_fkey" FOREIGN KEY ("parentNoteId") REFERENCES "InternalNote" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TeamTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "caseId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "assignedTo" TEXT NOT NULL,
    "assignedBy" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "dueDate" DATETIME,
    "startDate" DATETIME,
    "completedAt" DATETIME,
    "watchers" TEXT,
    "comments" TEXT,
    "checklist" TEXT,
    "tags" TEXT,
    "attachments" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TeamTask_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TeamTask_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TeamActivity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "activityType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "caseId" TEXT,
    "noteId" TEXT,
    "taskId" TEXT,
    "performedBy" TEXT NOT NULL,
    "targetUser" TEXT,
    "metadata" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TeamActivity_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CaseTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "assignedToId" TEXT,
    "dueDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CaseTask_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CaseTask_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CaseHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "performedBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CaseHistory_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Quote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "hospitalId" TEXT,
    "procedureName" TEXT NOT NULL,
    "costMin" REAL NOT NULL,
    "costMax" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "hospitalStayDays" INTEGER,
    "totalStayDays" INTEGER,
    "roomType" TEXT,
    "inclusions" TEXT,
    "exclusions" TEXT,
    "notes" TEXT,
    "costBreakdown" TEXT,
    "validUntil" DATETIME,
    "termsAndConditions" TEXT,
    "negotiationRequested" BOOLEAN NOT NULL DEFAULT false,
    "negotiationReason" TEXT,
    "negotiationAmount" REAL,
    "isPreferred" BOOLEAN NOT NULL DEFAULT false,
    "isAlternative" BOOLEAN NOT NULL DEFAULT false,
    "selectionOrder" INTEGER,
    "isRecommended" BOOLEAN NOT NULL DEFAULT false,
    "tier" TEXT,
    "packageName" TEXT,
    "badge" TEXT,
    "badgeColor" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "originalPrice" REAL,
    "discountPercent" REAL,
    "discountAmount" REAL,
    "savingsText" TEXT,
    "highlights" TEXT,
    "addons" TEXT,
    "comparisonKey" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "revisionRequested" BOOLEAN NOT NULL DEFAULT false,
    "revisionRequestReason" TEXT,
    "acceptedAt" DATETIME,
    "rejectedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Quote_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Quote_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "label" TEXT,
    "type" TEXT,
    "amount" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" TEXT NOT NULL,
    "gatewayId" TEXT,
    "description" TEXT,
    "paymentMethod" TEXT,
    "transactionId" TEXT,
    "receiptNumber" TEXT,
    "receiptUrl" TEXT,
    "dueDate" DATETIME,
    "paidDate" DATETIME,
    "reminderSentAt" DATETIME,
    "refundAmount" REAL DEFAULT 0,
    "refundReason" TEXT,
    "refundDate" DATETIME,
    "refundedBy" TEXT,
    "hospitalShare" REAL,
    "platformFee" REAL,
    "commissionRate" REAL,
    "commissionPaid" BOOLEAN NOT NULL DEFAULT false,
    "payerName" TEXT,
    "payerEmail" TEXT,
    "payerPhone" TEXT,
    "invoiceNumber" TEXT,
    "invoiceUrl" TEXT,
    "notes" TEXT,
    "reconciledAt" DATETIME,
    "reconciledBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Payment_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaymentReminder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "paymentId" TEXT NOT NULL,
    "reminderType" TEXT NOT NULL,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentBy" TEXT,
    "channel" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    CONSTRAINT "PaymentReminder_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommissionRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "commissionRate" REAL NOT NULL,
    "baseAmount" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "paidDate" DATETIME,
    "paidBy" TEXT,
    "paymentMethod" TEXT,
    "paymentReference" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CommissionRecord_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FinancialSummary" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "totalRevenue" REAL NOT NULL DEFAULT 0,
    "paidAmount" REAL NOT NULL DEFAULT 0,
    "pendingAmount" REAL NOT NULL DEFAULT 0,
    "refundedAmount" REAL NOT NULL DEFAULT 0,
    "totalCommission" REAL NOT NULL DEFAULT 0,
    "commissionPaid" REAL NOT NULL DEFAULT 0,
    "commissionPending" REAL NOT NULL DEFAULT 0,
    "totalPayments" INTEGER NOT NULL DEFAULT 0,
    "successfulPayments" INTEGER NOT NULL DEFAULT 0,
    "failedPayments" INTEGER NOT NULL DEFAULT 0,
    "refundCount" INTEGER NOT NULL DEFAULT 0,
    "averagePayment" REAL NOT NULL DEFAULT 0,
    "averageRefund" REAL NOT NULL DEFAULT 0,
    "paymentMethodBreakdown" TEXT,
    "statusBreakdown" TEXT,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FinancialSummary_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Certification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "issuingBody" TEXT NOT NULL,
    "certificateNumber" TEXT,
    "dateIssued" DATETIME NOT NULL,
    "expiryDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "certificateUrl" TEXT,
    "verificationUrl" TEXT,
    "description" TEXT,
    "scope" TEXT,
    "displayOnProfile" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Certification_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QualityMetric" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "treatmentType" TEXT NOT NULL,
    "totalCases" INTEGER NOT NULL DEFAULT 0,
    "successfulCases" INTEGER NOT NULL DEFAULT 0,
    "successRate" REAL NOT NULL DEFAULT 0,
    "satisfactionScore" REAL NOT NULL DEFAULT 0,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "averageRecoveryDays" REAL NOT NULL DEFAULT 0,
    "minRecoveryDays" INTEGER,
    "maxRecoveryDays" INTEGER,
    "complicationCount" INTEGER NOT NULL DEFAULT 0,
    "complicationRate" REAL NOT NULL DEFAULT 0,
    "minorComplications" INTEGER NOT NULL DEFAULT 0,
    "majorComplications" INTEGER NOT NULL DEFAULT 0,
    "readmissionCount" INTEGER NOT NULL DEFAULT 0,
    "readmissionRate" REAL NOT NULL DEFAULT 0,
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "QualityMetric_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Testimonial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "patientId" TEXT,
    "patientName" TEXT NOT NULL,
    "patientCountry" TEXT,
    "patientAge" INTEGER,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "rating" REAL NOT NULL,
    "treatmentType" TEXT NOT NULL,
    "treatmentDate" DATETIME,
    "photos" TEXT,
    "videoUrl" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" DATETIME,
    "verifiedBy" TEXT,
    "hasPhotoConsent" BOOLEAN NOT NULL DEFAULT false,
    "hasVideoConsent" BOOLEAN NOT NULL DEFAULT false,
    "hasPublishConsent" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "publishedAt" DATETIME,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "helpfulCount" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Testimonial_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BeforeAfterGallery" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "patientId" TEXT,
    "treatmentType" TEXT NOT NULL,
    "treatmentDate" DATETIME,
    "beforePhoto" TEXT NOT NULL,
    "afterPhoto" TEXT NOT NULL,
    "daysAfter" INTEGER,
    "description" TEXT,
    "notes" TEXT,
    "hasConsent" BOOLEAN NOT NULL DEFAULT false,
    "consentDate" DATETIME,
    "consentForm" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "publishedAt" DATETIME,
    "displayOnProfile" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "BeforeAfterGallery_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MedicalStaffCredential" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "staffName" TEXT NOT NULL,
    "staffRole" TEXT NOT NULL,
    "specialization" TEXT NOT NULL,
    "photoUrl" TEXT,
    "medicalDegree" TEXT NOT NULL,
    "university" TEXT,
    "graduationYear" INTEGER,
    "certifications" TEXT,
    "yearsExperience" INTEGER,
    "specializations" TEXT,
    "publications" INTEGER NOT NULL DEFAULT 0,
    "awards" TEXT,
    "languages" TEXT,
    "bio" TEXT,
    "displayOnProfile" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MedicalStaffCredential_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Doctor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "photoUrl" TEXT,
    "title" TEXT,
    "specialization" TEXT NOT NULL,
    "subSpecialty" TEXT,
    "medicalDegree" TEXT NOT NULL,
    "university" TEXT,
    "graduationYear" INTEGER,
    "licenseNumber" TEXT,
    "yearsExperience" INTEGER,
    "certifications" TEXT,
    "memberships" TEXT,
    "treatmentTypes" TEXT,
    "languages" TEXT,
    "bio" TEXT,
    "publications" INTEGER NOT NULL DEFAULT 0,
    "awards" TEXT,
    "totalCases" INTEGER NOT NULL DEFAULT 0,
    "successRate" REAL NOT NULL DEFAULT 0,
    "avgSatisfaction" REAL NOT NULL DEFAULT 0,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "maxCasesPerMonth" INTEGER NOT NULL DEFAULT 20,
    "acceptsNewPatients" BOOLEAN NOT NULL DEFAULT true,
    "consultationFee" REAL,
    "consultationCurrency" TEXT NOT NULL DEFAULT 'USD',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Doctor_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DoctorAvailability" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "doctorId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "isBooked" BOOLEAN NOT NULL DEFAULT false,
    "slotType" TEXT NOT NULL DEFAULT 'CONSULTATION',
    "maxBookings" INTEGER NOT NULL DEFAULT 1,
    "currentBookings" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DoctorAvailability_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CaseAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'PRIMARY',
    "assignedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assignedBy" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ASSIGNED',
    "acceptedAt" DATETIME,
    "completedAt" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CaseAssignment_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CaseAssignment_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DoctorTestimonial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "doctorId" TEXT NOT NULL,
    "patientId" TEXT,
    "patientName" TEXT NOT NULL,
    "rating" REAL NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "treatmentType" TEXT,
    "treatmentDate" DATETIME,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DoctorTestimonial_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QuoteRecommendation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quoteId" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "suggestedPrice" REAL NOT NULL,
    "suggestedCurrency" TEXT NOT NULL DEFAULT 'USD',
    "confidence" REAL NOT NULL,
    "winProbability" REAL NOT NULL,
    "competitiveScore" REAL NOT NULL,
    "recommendedInclusions" TEXT,
    "upsellSuggestions" TEXT,
    "avgCompetitorPrice" REAL,
    "pricePosition" TEXT,
    "optimalSendTime" DATETIME,
    "urgencyScore" REAL,
    "similarQuotesCount" INTEGER NOT NULL DEFAULT 0,
    "similarQuotesWonRate" REAL,
    "factors" TEXT,
    "wasAccepted" BOOLEAN NOT NULL DEFAULT false,
    "actualQuoteAmount" REAL,
    "wasWon" BOOLEAN,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "QuoteRecommendation_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "QuoteRecommendation_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PriceOptimizationAlert" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "treatmentType" TEXT NOT NULL,
    "currentAvgPrice" REAL NOT NULL,
    "suggestedPrice" REAL NOT NULL,
    "priceDifference" REAL NOT NULL,
    "alertType" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "message" TEXT NOT NULL,
    "competitorData" TEXT,
    "marketTrends" TEXT,
    "acknowledged" BOOLEAN NOT NULL DEFAULT false,
    "acknowledgedAt" DATETIME,
    "acknowledgedBy" TEXT,
    "actionTaken" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PriceOptimizationAlert_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TravelCoordination" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "arrivalDate" DATETIME,
    "arrivalFlightNo" TEXT,
    "arrivalAirport" TEXT,
    "arrivalTime" TEXT,
    "departureDate" DATETIME,
    "departureFlightNo" TEXT,
    "departureTime" TEXT,
    "pickupRequired" BOOLEAN NOT NULL DEFAULT false,
    "pickupArranged" BOOLEAN NOT NULL DEFAULT false,
    "pickupDriver" TEXT,
    "pickupVehicle" TEXT,
    "pickupNotes" TEXT,
    "hotelName" TEXT,
    "hotelAddress" TEXT,
    "hotelPhone" TEXT,
    "hotelCheckIn" DATETIME,
    "hotelCheckOut" DATETIME,
    "hotelConfirmation" TEXT,
    "hotelDistance" REAL,
    "hotelRating" REAL,
    "hotelPricePerNight" REAL,
    "visaRequired" BOOLEAN NOT NULL DEFAULT false,
    "visaType" TEXT,
    "visaStatus" TEXT,
    "visaApplicationDate" DATETIME,
    "visaApprovalDate" DATETIME,
    "visaNotes" TEXT,
    "guideRequired" BOOLEAN NOT NULL DEFAULT false,
    "guideArranged" BOOLEAN NOT NULL DEFAULT false,
    "guideName" TEXT,
    "guideContact" TEXT,
    "guideLanguages" TEXT,
    "guideServices" TEXT,
    "transportType" TEXT,
    "transportArranged" BOOLEAN NOT NULL DEFAULT false,
    "transportDetails" TEXT,
    "transportCost" REAL,
    "itinerary" TEXT,
    "localEmergency" TEXT,
    "hospitalContact" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PLANNING',
    "notes" TEXT,
    "specialRequirements" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TravelCoordination_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TravelCoordination_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RecommendedHotel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "website" TEXT,
    "distanceFromHospital" REAL NOT NULL,
    "latitude" REAL,
    "longitude" REAL,
    "starRating" REAL,
    "guestRating" REAL,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "priceRangeMin" REAL NOT NULL,
    "priceRangeMax" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "amenities" TEXT,
    "hasAirportPickup" BOOLEAN NOT NULL DEFAULT false,
    "hasRestaurant" BOOLEAN NOT NULL DEFAULT false,
    "hasWifi" BOOLEAN NOT NULL DEFAULT false,
    "hasAccessibility" BOOLEAN NOT NULL DEFAULT false,
    "photos" TEXT,
    "isPartnerHotel" BOOLEAN NOT NULL DEFAULT false,
    "discountPercent" REAL,
    "description" TEXT,
    "bookingUrl" TEXT,
    "bookingPhone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "RecommendedHotel_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CompetitorHospital" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "website" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "competitorType" TEXT NOT NULL DEFAULT 'DIRECT',
    "threatLevel" TEXT NOT NULL DEFAULT 'MEDIUM',
    "marketShare" REAL,
    "patientVolume" INTEGER,
    "specializations" TEXT,
    "strengths" TEXT,
    "weaknesses" TEXT,
    "certifications" TEXT,
    "overallRating" REAL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isMonitored" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CompetitorHospital_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CompetitorPricing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitorId" TEXT NOT NULL,
    "treatmentType" TEXT NOT NULL,
    "priceMin" REAL NOT NULL,
    "priceMax" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "inclusions" TEXT,
    "exclusions" TEXT,
    "ourPriceMin" REAL,
    "ourPriceMax" REAL,
    "priceDiff" REAL,
    "source" TEXT,
    "reliability" TEXT NOT NULL DEFAULT 'MEDIUM',
    "effectiveDate" DATETIME,
    "lastUpdated" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CompetitorPricing_competitorId_fkey" FOREIGN KEY ("competitorId") REFERENCES "CompetitorHospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WinLossRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "competitorId" TEXT,
    "caseId" TEXT,
    "outcome" TEXT NOT NULL,
    "treatmentType" TEXT NOT NULL,
    "quoteAmount" REAL,
    "competitorAmount" REAL,
    "decisionFactors" TEXT,
    "reason" TEXT,
    "feedbackNotes" TEXT,
    "competitorsConsidered" TEXT,
    "decisionDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "WinLossRecord_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WinLossRecord_competitorId_fkey" FOREIGN KEY ("competitorId") REFERENCES "CompetitorHospital" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CompetitorNews" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "newsType" TEXT NOT NULL,
    "content" TEXT,
    "sourceUrl" TEXT,
    "source" TEXT,
    "impactLevel" TEXT NOT NULL DEFAULT 'MEDIUM',
    "relevance" TEXT,
    "requiresAction" BOOLEAN NOT NULL DEFAULT false,
    "actionTaken" TEXT,
    "actionBy" TEXT,
    "publishDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CompetitorNews_competitorId_fkey" FOREIGN KEY ("competitorId") REFERENCES "CompetitorHospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MarketDifferentiator" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "strengthLevel" TEXT NOT NULL DEFAULT 'MEDIUM',
    "isUnique" BOOLEAN NOT NULL DEFAULT false,
    "competitorCount" INTEGER NOT NULL DEFAULT 0,
    "supportingData" TEXT,
    "isPromoted" BOOLEAN NOT NULL DEFAULT false,
    "marketingMessage" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MarketDifferentiator_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SurveyTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "surveyType" TEXT NOT NULL DEFAULT 'SATISFACTION',
    "questions" TEXT NOT NULL,
    "hasNPS" BOOLEAN NOT NULL DEFAULT true,
    "npsQuestion" TEXT NOT NULL DEFAULT 'How likely are you to recommend us to a friend or colleague?',
    "triggerType" TEXT NOT NULL DEFAULT 'POST_TREATMENT',
    "triggerDelay" INTEGER NOT NULL DEFAULT 7,
    "deliveryMethod" TEXT NOT NULL DEFAULT 'EMAIL',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "sentCount" INTEGER NOT NULL DEFAULT 0,
    "responseCount" INTEGER NOT NULL DEFAULT 0,
    "responseRate" REAL NOT NULL DEFAULT 0,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SurveyTemplate_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Survey" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "caseId" TEXT,
    "patientId" TEXT NOT NULL,
    "surveyType" TEXT NOT NULL,
    "questions" TEXT NOT NULL,
    "sentAt" DATETIME,
    "sentVia" TEXT,
    "respondedAt" DATETIME,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "expiresAt" DATETIME,
    "surveyToken" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Survey_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "SurveyTemplate" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Survey_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Survey_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SurveyResponse" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "surveyId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "questionText" TEXT NOT NULL,
    "questionType" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "npsScore" INTEGER,
    "npsCategory" TEXT,
    "ratingScore" REAL,
    "sentiment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SurveyResponse_surveyId_fkey" FOREIGN KEY ("surveyId") REFERENCES "Survey" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SurveyActionItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "surveyId" TEXT NOT NULL,
    "responseId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "patientFeedback" TEXT,
    "npsScore" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "assignedTo" TEXT,
    "assignedAt" DATETIME,
    "resolvedAt" DATETIME,
    "resolvedBy" TEXT,
    "resolution" TEXT,
    "impactLevel" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SurveyActionItem_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "NPSRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "totalResponses" INTEGER NOT NULL DEFAULT 0,
    "promoters" INTEGER NOT NULL DEFAULT 0,
    "passives" INTEGER NOT NULL DEFAULT 0,
    "detractors" INTEGER NOT NULL DEFAULT 0,
    "npsScore" REAL NOT NULL DEFAULT 0,
    "avgRating" REAL NOT NULL DEFAULT 0,
    "treatmentType" TEXT,
    "previousNPS" REAL,
    "npsChange" REAL,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "NPSRecord_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "paymentId" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "url" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Invoice_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Refund" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "paymentId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL,
    "gatewayRefundId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "targetRole" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "scheduledAt" DATETIME,
    "sentAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CampaignLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaignId" TEXT NOT NULL,
    "recipientId" TEXT,
    "recipientEmail" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CampaignLog_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WebhookEndpoint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "url" TEXT NOT NULL,
    "events" TEXT NOT NULL,
    "secret" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "IntegrationSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "provider" TEXT NOT NULL,
    "credentials" TEXT NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "HospitalLead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "country" TEXT,
    "treatmentType" TEXT,
    "budgetRange" TEXT,
    "urgency" TEXT,
    "score" INTEGER NOT NULL DEFAULT 0,
    "scoreBreakdown" TEXT,
    "temperature" TEXT NOT NULL DEFAULT 'COLD',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "substatus" TEXT,
    "source" TEXT,
    "sourceDetails" TEXT,
    "utm" TEXT,
    "assignedTo" TEXT,
    "assignedAt" DATETIME,
    "quoteSent" BOOLEAN NOT NULL DEFAULT false,
    "quoteSentAt" DATETIME,
    "quoteExpiresAt" DATETIME,
    "quoteAmount" REAL,
    "quoteCurrency" TEXT,
    "competitorNotes" TEXT,
    "competitorPricing" TEXT,
    "lostReason" TEXT,
    "lostDetails" TEXT,
    "lostAt" DATETIME,
    "convertedAt" DATETIME,
    "convertedCaseId" TEXT,
    "reengagementCount" INTEGER NOT NULL DEFAULT 0,
    "lastReengagedAt" DATETIME,
    "notes" TEXT,
    "tags" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
    "lastContactedAt" DATETIME,
    "nextFollowUpAt" DATETIME,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HospitalLead_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LeadActivity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "metadata" TEXT,
    "wasSuccessful" BOOLEAN NOT NULL DEFAULT true,
    "responseReceived" BOOLEAN NOT NULL DEFAULT false,
    "performedBy" TEXT NOT NULL,
    "performedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeadActivity_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "HospitalLead" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FollowUpTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT,
    "caseId" TEXT,
    "hospitalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "assignedTo" TEXT NOT NULL,
    "assignedBy" TEXT NOT NULL,
    "dueDate" DATETIME NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "completedAt" DATETIME,
    "completedBy" TEXT,
    "notes" TEXT,
    "outcome" TEXT,
    "reminderSent" BOOLEAN NOT NULL DEFAULT false,
    "reminderAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FollowUpTask_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "HospitalLead" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FollowUpTask_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FollowUpTask_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "source" TEXT,
    "score" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Referral" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "referrerId" TEXT NOT NULL,
    "referredUserId" TEXT,
    "code" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reward" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Referral_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Referral_referredUserId_fkey" FOREIGN KEY ("referredUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resourceId" TEXT,
    "details" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HospitalUser" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'COORDINATOR',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HospitalUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "HospitalUser_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CaseHospitalAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "instructions" TEXT,
    "dueDate" DATETIME,
    "createdById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CaseHospitalAssignment_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CaseHospitalAssignment_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CaseHospitalAssignment_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Treatment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT,
    "overview" TEXT,
    "whyIndia" TEXT,
    "procedures" TEXT,
    "costs" TEXT,
    "stayInfo" TEXT,
    "recovery" TEXT,
    "popularCities" TEXT,
    "heroImage" TEXT,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Destination" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT,
    "overview" TEXT,
    "medicalStrengths" TEXT,
    "popularTreatments" TEXT,
    "keyHospitals" TEXT,
    "connectivity" TEXT,
    "environment" TEXT,
    "stayOptions" TEXT,
    "heroImage" TEXT,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Hospital" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "city" TEXT NOT NULL,
    "tagline" TEXT,
    "overview" TEXT,
    "accreditations" TEXT,
    "bedCount" INTEGER,
    "specialties" TEXT,
    "flagshipTreatments" TEXT,
    "suitableFor" TEXT,
    "airportInfo" TEXT,
    "internalContact" TEXT,
    "websiteUrl" TEXT,
    "gallery" TEXT,
    "isPartner" BOOLEAN NOT NULL DEFAULT false,
    "destinationId" TEXT,
    "heroImage" TEXT,
    "logo" TEXT,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Hospital_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "category" TEXT,
    "tags" TEXT,
    "coverImage" TEXT,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FAQ" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "category" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "showOnHome" BOOLEAN NOT NULL DEFAULT false,
    "showOnFaq" BOOLEAN NOT NULL DEFAULT true,
    "treatmentId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FAQ_treatmentId_fkey" FOREIGN KEY ("treatmentId") REFERENCES "Treatment" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StaticPage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "link" TEXT,
    "metadata" TEXT,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "category" TEXT,
    "sentViaEmail" BOOLEAN NOT NULL DEFAULT false,
    "sentViaPush" BOOLEAN NOT NULL DEFAULT false,
    "sentViaSMS" BOOLEAN NOT NULL DEFAULT false,
    "clickedAt" DATETIME,
    "dismissedAt" DATETIME,
    "expiresAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "NotificationPreference" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "emailEnabled" BOOLEAN NOT NULL DEFAULT true,
    "pushEnabled" BOOLEAN NOT NULL DEFAULT true,
    "smsEnabled" BOOLEAN NOT NULL DEFAULT false,
    "inAppEnabled" BOOLEAN NOT NULL DEFAULT true,
    "caseAssignment" BOOLEAN NOT NULL DEFAULT true,
    "quoteAccepted" BOOLEAN NOT NULL DEFAULT true,
    "quoteRejected" BOOLEAN NOT NULL DEFAULT true,
    "paymentReceived" BOOLEAN NOT NULL DEFAULT true,
    "documentUploaded" BOOLEAN NOT NULL DEFAULT true,
    "urgentMessage" BOOLEAN NOT NULL DEFAULT true,
    "slaBreach" BOOLEAN NOT NULL DEFAULT true,
    "appointmentReminder" BOOLEAN NOT NULL DEFAULT true,
    "leadActivity" BOOLEAN NOT NULL DEFAULT true,
    "taskDue" BOOLEAN NOT NULL DEFAULT true,
    "dailyDigest" BOOLEAN NOT NULL DEFAULT false,
    "weeklyDigest" BOOLEAN NOT NULL DEFAULT false,
    "digestTime" TEXT,
    "quietHoursEnabled" BOOLEAN NOT NULL DEFAULT false,
    "quietHoursStart" TEXT,
    "quietHoursEnd" TEXT,
    "soundEnabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "NotificationPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PushSubscription" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "keys" TEXT NOT NULL,
    "userAgent" TEXT,
    "deviceName" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastUsedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PushSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QuoteTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "procedureName" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "hospitalStayDays" INTEGER,
    "totalStayDays" INTEGER,
    "roomType" TEXT,
    "inclusions" TEXT,
    "exclusions" TEXT,
    "notes" TEXT,
    "termsAndConditions" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "approvalStatus" TEXT NOT NULL DEFAULT 'DRAFT',
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT NOT NULL,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "lastUsedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "QuoteTemplate_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QuoteTemplateVersion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "changeLog" TEXT,
    "templateData" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuoteTemplateVersion_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "QuoteTemplate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QuotePackage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tier" TEXT NOT NULL DEFAULT 'STANDARD',
    "description" TEXT,
    "costMin" REAL NOT NULL,
    "costMax" REAL NOT NULL,
    "inclusions" TEXT,
    "exclusions" TEXT,
    "additionalBenefits" TEXT,
    "isRecommended" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "badge" TEXT,
    "color" TEXT,
    "discountPercent" REAL,
    "discountAmount" REAL,
    "savingsText" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "QuotePackage_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "QuoteTemplate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PricingRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "ruleType" TEXT NOT NULL,
    "conditions" TEXT,
    "discountType" TEXT NOT NULL,
    "discountValue" REAL NOT NULL,
    "validFrom" DATETIME,
    "validUntil" DATETIME,
    "maxUsage" INTEGER,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PricingRule_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "QuoteTemplate" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PricingRule_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CurrencyRate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fromCurrency" TEXT NOT NULL,
    "toCurrency" TEXT NOT NULL,
    "rate" REAL NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'MANUAL',
    "provider" TEXT,
    "validFrom" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastUpdated" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CurrencyConversionLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quoteId" TEXT,
    "caseId" TEXT,
    "fromCurrency" TEXT NOT NULL,
    "toCurrency" TEXT NOT NULL,
    "fromAmount" REAL NOT NULL,
    "toAmount" REAL NOT NULL,
    "exchangeRate" REAL NOT NULL,
    "convertedFor" TEXT,
    "userId" TEXT,
    "convertedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "GeoPricing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "country" TEXT,
    "region" TEXT,
    "continents" TEXT,
    "treatmentType" TEXT,
    "adjustmentType" TEXT NOT NULL,
    "adjustmentValue" REAL NOT NULL,
    "reason" TEXT,
    "validFrom" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GeoPricing_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LoyaltyDiscount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "minCases" INTEGER NOT NULL DEFAULT 1,
    "minRevenue" REAL,
    "patientTypes" TEXT,
    "discountType" TEXT NOT NULL,
    "discountValue" REAL NOT NULL,
    "maxDiscount" REAL,
    "applicableTo" TEXT,
    "validFrom" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LoyaltyDiscount_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Surgeon" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "specialization" TEXT NOT NULL,
    "qualifications" TEXT,
    "experience" INTEGER,
    "email" TEXT,
    "phone" TEXT,
    "licenseNumber" TEXT,
    "bio" TEXT,
    "languages" TEXT,
    "profileImage" TEXT,
    "workingDays" TEXT,
    "workingHours" TEXT,
    "casesCompleted" INTEGER NOT NULL DEFAULT 0,
    "averageRating" REAL NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Surgeon_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HospitalAvailability" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT,
    "resourceName" TEXT NOT NULL,
    "surgeonId" TEXT,
    "date" DATETIME NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "totalCapacity" INTEGER NOT NULL DEFAULT 1,
    "availableCapacity" INTEGER NOT NULL DEFAULT 1,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "isBlocked" BOOLEAN NOT NULL DEFAULT false,
    "blockReason" TEXT,
    "isRecurring" BOOLEAN NOT NULL DEFAULT false,
    "recurrenceRule" TEXT,
    "parentPatternId" TEXT,
    "bufferBefore" INTEGER NOT NULL DEFAULT 0,
    "bufferAfter" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HospitalAvailability_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "HospitalAvailability_surgeonId_fkey" FOREIGN KEY ("surgeonId") REFERENCES "Surgeon" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ResourceBooking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hospitalId" TEXT NOT NULL,
    "availabilityId" TEXT NOT NULL,
    "caseId" TEXT,
    "resourceType" TEXT NOT NULL,
    "resourceName" TEXT NOT NULL,
    "surgeonId" TEXT,
    "bookingDate" DATETIME NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "duration" INTEGER NOT NULL,
    "patientName" TEXT,
    "patientEmail" TEXT,
    "patientPhone" TEXT,
    "procedureType" TEXT,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
    "confirmedBy" TEXT,
    "confirmedAt" DATETIME,
    "cancelledAt" DATETIME,
    "cancellationReason" TEXT,
    "cancelledBy" TEXT,
    "hasConflict" BOOLEAN NOT NULL DEFAULT false,
    "conflictDetails" TEXT,
    "reminderSent" BOOLEAN NOT NULL DEFAULT false,
    "reminderSentAt" DATETIME,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ResourceBooking_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ResourceBooking_availabilityId_fkey" FOREIGN KEY ("availabilityId") REFERENCES "HospitalAvailability" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ResourceBooking_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ResourceBooking_surgeonId_fkey" FOREIGN KEY ("surgeonId") REFERENCES "Surgeon" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PageView" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pageType" TEXT NOT NULL,
    "resourceId" TEXT,
    "resourceSlug" TEXT,
    "sessionId" TEXT,
    "userId" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "country" TEXT,
    "viewedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "duration" INTEGER,
    "referrer" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT
);

-- CreateTable
CREATE TABLE "ActivityEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventType" TEXT NOT NULL,
    "resourceType" TEXT,
    "resourceId" TEXT,
    "resourceName" TEXT,
    "displayName" TEXT NOT NULL,
    "userCountry" TEXT,
    "description" TEXT,
    "metadata" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" DATETIME
);

-- CreateTable
CREATE TABLE "SocialProofMetric" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "metricType" TEXT NOT NULL,
    "resourceType" TEXT,
    "resourceId" TEXT,
    "value" REAL NOT NULL,
    "displayValue" TEXT NOT NULL,
    "lastUpdated" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cacheDuration" INTEGER NOT NULL DEFAULT 300
);

-- CreateTable
CREATE TABLE "TrustBadge" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "badgeUrl" TEXT,
    "color" TEXT,
    "resourceType" TEXT,
    "resourceId" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedBy" TEXT,
    "verifiedAt" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "VideoTestimonial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "patientId" TEXT,
    "patientName" TEXT NOT NULL,
    "patientCountry" TEXT NOT NULL,
    "patientCity" TEXT,
    "patientAge" INTEGER,
    "videoUrl" TEXT NOT NULL,
    "videoThumbnail" TEXT,
    "videoDuration" INTEGER NOT NULL,
    "videoTitle" TEXT NOT NULL,
    "videoDescription" TEXT NOT NULL,
    "treatmentType" TEXT NOT NULL,
    "treatmentCategory" TEXT,
    "hospitalId" TEXT,
    "hospitalName" TEXT NOT NULL,
    "hospitalCity" TEXT NOT NULL,
    "doctorName" TEXT,
    "treatmentDate" DATETIME NOT NULL,
    "recoveryDuration" TEXT,
    "beforePhotos" TEXT,
    "afterPhotos" TEXT,
    "photosConsent" BOOLEAN NOT NULL DEFAULT false,
    "overallRating" INTEGER NOT NULL,
    "treatmentRating" INTEGER,
    "hospitalRating" INTEGER,
    "supportRating" INTEGER,
    "reviewText" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" DATETIME,
    "verifiedById" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "shares" INTEGER NOT NULL DEFAULT 0,
    "consentGiven" BOOLEAN NOT NULL DEFAULT false,
    "consentDate" DATETIME,
    "allowContact" BOOLEAN NOT NULL DEFAULT false,
    "tags" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "publishedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VideoTestimonial_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "VideoTestimonial_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "VideoTestimonial_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChatConversation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "patientId" TEXT,
    "guestEmail" TEXT,
    "guestName" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "subject" TEXT,
    "lastMessageAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ChatConversation_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT,
    "senderName" TEXT NOT NULL,
    "senderType" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "messageType" TEXT NOT NULL DEFAULT 'TEXT',
    "fileUrl" TEXT,
    "fileName" TEXT,
    "fileSize" INTEGER,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ChatMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "ChatConversation" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ChatMessage_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChatParticipant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "conversationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MEMBER',
    "joinedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastReadAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatParticipant_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "ChatConversation" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ChatParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QuickReply" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "category" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "QuickReply_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "_HospitalToTreatment" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_HospitalToTreatment_A_fkey" FOREIGN KEY ("A") REFERENCES "Hospital" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_HospitalToTreatment_B_fkey" FOREIGN KEY ("B") REFERENCES "Treatment" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_referralCode_key" ON "User"("referralCode");

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");

-- CreateIndex
CREATE UNIQUE INDEX "Patient_userId_key" ON "Patient"("userId");

-- CreateIndex
CREATE INDEX "Case_patientId_idx" ON "Case"("patientId");

-- CreateIndex
CREATE INDEX "Case_status_idx" ON "Case"("status");

-- CreateIndex
CREATE UNIQUE INDEX "CaseReview_caseId_key" ON "CaseReview"("caseId");

-- CreateIndex
CREATE INDEX "PatientTestimonial_caseId_idx" ON "PatientTestimonial"("caseId");

-- CreateIndex
CREATE INDEX "PatientTestimonial_patientId_idx" ON "PatientTestimonial"("patientId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseClosure_caseId_key" ON "CaseClosure"("caseId");

-- CreateIndex
CREATE INDEX "MedicalRecordArchive_caseId_idx" ON "MedicalRecordArchive"("caseId");

-- CreateIndex
CREATE INDEX "RevisitPlan_caseId_idx" ON "RevisitPlan"("caseId");

-- CreateIndex
CREATE INDEX "InsuranceClaim_caseId_idx" ON "InsuranceClaim"("caseId");

-- CreateIndex
CREATE INDEX "TaxDocument_caseId_idx" ON "TaxDocument"("caseId");

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_timeSlotId_key" ON "Appointment"("timeSlotId");

-- CreateIndex
CREATE INDEX "Appointment_caseId_idx" ON "Appointment"("caseId");

-- CreateIndex
CREATE INDEX "Appointment_date_idx" ON "Appointment"("date");

-- CreateIndex
CREATE INDEX "Appointment_status_idx" ON "Appointment"("status");

-- CreateIndex
CREATE INDEX "Appointment_parentAppointmentId_idx" ON "Appointment"("parentAppointmentId");

-- CreateIndex
CREATE INDEX "AvailableTimeSlot_date_idx" ON "AvailableTimeSlot"("date");

-- CreateIndex
CREATE INDEX "AvailableTimeSlot_staffId_idx" ON "AvailableTimeSlot"("staffId");

-- CreateIndex
CREATE INDEX "AvailableTimeSlot_isAvailable_idx" ON "AvailableTimeSlot"("isAvailable");

-- CreateIndex
CREATE UNIQUE INDEX "TravelPlan_caseId_key" ON "TravelPlan"("caseId");

-- CreateIndex
CREATE INDEX "TravelRequest_travelPlanId_idx" ON "TravelRequest"("travelPlanId");

-- CreateIndex
CREATE INDEX "TravelRequest_type_idx" ON "TravelRequest"("type");

-- CreateIndex
CREATE INDEX "TravelRequest_status_idx" ON "TravelRequest"("status");

-- CreateIndex
CREATE INDEX "Message_caseId_idx" ON "Message"("caseId");

-- CreateIndex
CREATE INDEX "Message_parentId_idx" ON "Message"("parentId");

-- CreateIndex
CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Document_shareToken_key" ON "Document"("shareToken");

-- CreateIndex
CREATE INDEX "DocumentTemplate_hospitalId_idx" ON "DocumentTemplate"("hospitalId");

-- CreateIndex
CREATE INDEX "DocumentTemplate_category_idx" ON "DocumentTemplate"("category");

-- CreateIndex
CREATE INDEX "DocumentTemplate_isActive_idx" ON "DocumentTemplate"("isActive");

-- CreateIndex
CREATE INDEX "DocumentTemplate_language_idx" ON "DocumentTemplate"("language");

-- CreateIndex
CREATE INDEX "GeneratedDocument_hospitalId_idx" ON "GeneratedDocument"("hospitalId");

-- CreateIndex
CREATE INDEX "GeneratedDocument_templateId_idx" ON "GeneratedDocument"("templateId");

-- CreateIndex
CREATE INDEX "GeneratedDocument_caseId_idx" ON "GeneratedDocument"("caseId");

-- CreateIndex
CREATE INDEX "GeneratedDocument_category_idx" ON "GeneratedDocument"("category");

-- CreateIndex
CREATE INDEX "GeneratedDocument_status_idx" ON "GeneratedDocument"("status");

-- CreateIndex
CREATE INDEX "MessageTemplate_hospitalId_idx" ON "MessageTemplate"("hospitalId");

-- CreateIndex
CREATE INDEX "MessageTemplate_category_idx" ON "MessageTemplate"("category");

-- CreateIndex
CREATE INDEX "MessageTemplate_isActive_idx" ON "MessageTemplate"("isActive");

-- CreateIndex
CREATE INDEX "MessageTemplate_language_idx" ON "MessageTemplate"("language");

-- CreateIndex
CREATE INDEX "CommunicationAutomation_hospitalId_idx" ON "CommunicationAutomation"("hospitalId");

-- CreateIndex
CREATE INDEX "CommunicationAutomation_triggerType_idx" ON "CommunicationAutomation"("triggerType");

-- CreateIndex
CREATE INDEX "CommunicationAutomation_isActive_idx" ON "CommunicationAutomation"("isActive");

-- CreateIndex
CREATE INDEX "AutomationExecutionLog_automationId_idx" ON "AutomationExecutionLog"("automationId");

-- CreateIndex
CREATE INDEX "AutomationExecutionLog_caseId_idx" ON "AutomationExecutionLog"("caseId");

-- CreateIndex
CREATE INDEX "AutomationExecutionLog_status_idx" ON "AutomationExecutionLog"("status");

-- CreateIndex
CREATE INDEX "AutomationExecutionLog_executedAt_idx" ON "AutomationExecutionLog"("executedAt");

-- CreateIndex
CREATE INDEX "VideoConsultation_hospitalId_idx" ON "VideoConsultation"("hospitalId");

-- CreateIndex
CREATE INDEX "VideoConsultation_caseId_idx" ON "VideoConsultation"("caseId");

-- CreateIndex
CREATE INDEX "VideoConsultation_patientId_idx" ON "VideoConsultation"("patientId");

-- CreateIndex
CREATE INDEX "VideoConsultation_scheduledAt_idx" ON "VideoConsultation"("scheduledAt");

-- CreateIndex
CREATE INDEX "VideoConsultation_status_idx" ON "VideoConsultation"("status");

-- CreateIndex
CREATE INDEX "AutoReplyRule_hospitalId_idx" ON "AutoReplyRule"("hospitalId");

-- CreateIndex
CREATE INDEX "AutoReplyRule_isActive_idx" ON "AutoReplyRule"("isActive");

-- CreateIndex
CREATE INDEX "TreatmentCapacity_hospitalId_idx" ON "TreatmentCapacity"("hospitalId");

-- CreateIndex
CREATE INDEX "TreatmentCapacity_treatmentType_idx" ON "TreatmentCapacity"("treatmentType");

-- CreateIndex
CREATE INDEX "TreatmentCapacity_isActive_idx" ON "TreatmentCapacity"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "TreatmentCapacity_hospitalId_treatmentType_key" ON "TreatmentCapacity"("hospitalId", "treatmentType");

-- CreateIndex
CREATE INDEX "WaitlistEntry_hospitalId_idx" ON "WaitlistEntry"("hospitalId");

-- CreateIndex
CREATE INDEX "WaitlistEntry_patientId_idx" ON "WaitlistEntry"("patientId");

-- CreateIndex
CREATE INDEX "WaitlistEntry_treatmentType_idx" ON "WaitlistEntry"("treatmentType");

-- CreateIndex
CREATE INDEX "WaitlistEntry_status_idx" ON "WaitlistEntry"("status");

-- CreateIndex
CREATE INDEX "WaitlistEntry_position_idx" ON "WaitlistEntry"("position");

-- CreateIndex
CREATE INDEX "PatientJourneyMilestone_caseId_idx" ON "PatientJourneyMilestone"("caseId");

-- CreateIndex
CREATE INDEX "PatientJourneyMilestone_status_idx" ON "PatientJourneyMilestone"("status");

-- CreateIndex
CREATE INDEX "PatientJourneyMilestone_category_idx" ON "PatientJourneyMilestone"("category");

-- CreateIndex
CREATE INDEX "PatientJourneyMilestone_expectedDate_idx" ON "PatientJourneyMilestone"("expectedDate");

-- CreateIndex
CREATE INDEX "PatientJourneyMilestone_isCritical_idx" ON "PatientJourneyMilestone"("isCritical");

-- CreateIndex
CREATE INDEX "JourneyTemplate_hospitalId_idx" ON "JourneyTemplate"("hospitalId");

-- CreateIndex
CREATE INDEX "JourneyTemplate_treatmentType_idx" ON "JourneyTemplate"("treatmentType");

-- CreateIndex
CREATE INDEX "JourneyTemplate_isActive_idx" ON "JourneyTemplate"("isActive");

-- CreateIndex
CREATE INDEX "CapacityAlert_hospitalId_idx" ON "CapacityAlert"("hospitalId");

-- CreateIndex
CREATE INDEX "CapacityAlert_alertType_idx" ON "CapacityAlert"("alertType");

-- CreateIndex
CREATE INDEX "CapacityAlert_severity_idx" ON "CapacityAlert"("severity");

-- CreateIndex
CREATE INDEX "CapacityAlert_status_idx" ON "CapacityAlert"("status");

-- CreateIndex
CREATE INDEX "DocumentRequest_caseId_idx" ON "DocumentRequest"("caseId");

-- CreateIndex
CREATE INDEX "DocumentRequest_status_idx" ON "DocumentRequest"("status");

-- CreateIndex
CREATE INDEX "DocumentRequest_approvalStatus_idx" ON "DocumentRequest"("approvalStatus");

-- CreateIndex
CREATE INDEX "DocumentRequest_verificationStatus_idx" ON "DocumentRequest"("verificationStatus");

-- CreateIndex
CREATE INDEX "DocumentRequest_requestedFrom_idx" ON "DocumentRequest"("requestedFrom");

-- CreateIndex
CREATE INDEX "DocumentRequest_expiryDate_idx" ON "DocumentRequest"("expiryDate");

-- CreateIndex
CREATE INDEX "DocumentChecklist_hospitalId_idx" ON "DocumentChecklist"("hospitalId");

-- CreateIndex
CREATE INDEX "DocumentChecklist_treatmentType_idx" ON "DocumentChecklist"("treatmentType");

-- CreateIndex
CREATE INDEX "DocumentChecklist_isActive_idx" ON "DocumentChecklist"("isActive");

-- CreateIndex
CREATE INDEX "InternalNote_caseId_idx" ON "InternalNote"("caseId");

-- CreateIndex
CREATE INDEX "InternalNote_hospitalId_idx" ON "InternalNote"("hospitalId");

-- CreateIndex
CREATE INDEX "InternalNote_authorId_idx" ON "InternalNote"("authorId");

-- CreateIndex
CREATE INDEX "InternalNote_isHandover_idx" ON "InternalNote"("isHandover");

-- CreateIndex
CREATE INDEX "InternalNote_parentNoteId_idx" ON "InternalNote"("parentNoteId");

-- CreateIndex
CREATE INDEX "TeamTask_hospitalId_idx" ON "TeamTask"("hospitalId");

-- CreateIndex
CREATE INDEX "TeamTask_caseId_idx" ON "TeamTask"("caseId");

-- CreateIndex
CREATE INDEX "TeamTask_assignedTo_idx" ON "TeamTask"("assignedTo");

-- CreateIndex
CREATE INDEX "TeamTask_status_idx" ON "TeamTask"("status");

-- CreateIndex
CREATE INDEX "TeamTask_dueDate_idx" ON "TeamTask"("dueDate");

-- CreateIndex
CREATE INDEX "TeamActivity_hospitalId_idx" ON "TeamActivity"("hospitalId");

-- CreateIndex
CREATE INDEX "TeamActivity_performedBy_idx" ON "TeamActivity"("performedBy");

-- CreateIndex
CREATE INDEX "TeamActivity_targetUser_idx" ON "TeamActivity"("targetUser");

-- CreateIndex
CREATE INDEX "TeamActivity_activityType_idx" ON "TeamActivity"("activityType");

-- CreateIndex
CREATE INDEX "TeamActivity_createdAt_idx" ON "TeamActivity"("createdAt");

-- CreateIndex
CREATE INDEX "Payment_caseId_idx" ON "Payment"("caseId");

-- CreateIndex
CREATE INDEX "Payment_status_idx" ON "Payment"("status");

-- CreateIndex
CREATE INDEX "Payment_dueDate_idx" ON "Payment"("dueDate");

-- CreateIndex
CREATE INDEX "Payment_paidDate_idx" ON "Payment"("paidDate");

-- CreateIndex
CREATE INDEX "Payment_receiptNumber_idx" ON "Payment"("receiptNumber");

-- CreateIndex
CREATE INDEX "PaymentReminder_paymentId_idx" ON "PaymentReminder"("paymentId");

-- CreateIndex
CREATE INDEX "PaymentReminder_sentAt_idx" ON "PaymentReminder"("sentAt");

-- CreateIndex
CREATE INDEX "CommissionRecord_hospitalId_idx" ON "CommissionRecord"("hospitalId");

-- CreateIndex
CREATE INDEX "CommissionRecord_status_idx" ON "CommissionRecord"("status");

-- CreateIndex
CREATE INDEX "CommissionRecord_periodStart_idx" ON "CommissionRecord"("periodStart");

-- CreateIndex
CREATE INDEX "FinancialSummary_hospitalId_idx" ON "FinancialSummary"("hospitalId");

-- CreateIndex
CREATE INDEX "FinancialSummary_year_month_idx" ON "FinancialSummary"("year", "month");

-- CreateIndex
CREATE UNIQUE INDEX "FinancialSummary_hospitalId_month_year_key" ON "FinancialSummary"("hospitalId", "month", "year");

-- CreateIndex
CREATE INDEX "Certification_hospitalId_idx" ON "Certification"("hospitalId");

-- CreateIndex
CREATE INDEX "Certification_status_idx" ON "Certification"("status");

-- CreateIndex
CREATE INDEX "Certification_expiryDate_idx" ON "Certification"("expiryDate");

-- CreateIndex
CREATE INDEX "QualityMetric_hospitalId_idx" ON "QualityMetric"("hospitalId");

-- CreateIndex
CREATE INDEX "QualityMetric_treatmentType_idx" ON "QualityMetric"("treatmentType");

-- CreateIndex
CREATE INDEX "QualityMetric_periodStart_idx" ON "QualityMetric"("periodStart");

-- CreateIndex
CREATE UNIQUE INDEX "QualityMetric_hospitalId_treatmentType_periodStart_periodEnd_key" ON "QualityMetric"("hospitalId", "treatmentType", "periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "Testimonial_hospitalId_idx" ON "Testimonial"("hospitalId");

-- CreateIndex
CREATE INDEX "Testimonial_status_idx" ON "Testimonial"("status");

-- CreateIndex
CREATE INDEX "Testimonial_rating_idx" ON "Testimonial"("rating");

-- CreateIndex
CREATE INDEX "Testimonial_treatmentType_idx" ON "Testimonial"("treatmentType");

-- CreateIndex
CREATE INDEX "Testimonial_isFeatured_idx" ON "Testimonial"("isFeatured");

-- CreateIndex
CREATE INDEX "BeforeAfterGallery_hospitalId_idx" ON "BeforeAfterGallery"("hospitalId");

-- CreateIndex
CREATE INDEX "BeforeAfterGallery_status_idx" ON "BeforeAfterGallery"("status");

-- CreateIndex
CREATE INDEX "BeforeAfterGallery_treatmentType_idx" ON "BeforeAfterGallery"("treatmentType");

-- CreateIndex
CREATE INDEX "MedicalStaffCredential_hospitalId_idx" ON "MedicalStaffCredential"("hospitalId");

-- CreateIndex
CREATE INDEX "MedicalStaffCredential_staffRole_idx" ON "MedicalStaffCredential"("staffRole");

-- CreateIndex
CREATE INDEX "MedicalStaffCredential_specialization_idx" ON "MedicalStaffCredential"("specialization");

-- CreateIndex
CREATE INDEX "Doctor_hospitalId_idx" ON "Doctor"("hospitalId");

-- CreateIndex
CREATE INDEX "Doctor_specialization_idx" ON "Doctor"("specialization");

-- CreateIndex
CREATE INDEX "Doctor_isAvailable_idx" ON "Doctor"("isAvailable");

-- CreateIndex
CREATE INDEX "Doctor_isActive_idx" ON "Doctor"("isActive");

-- CreateIndex
CREATE INDEX "DoctorAvailability_doctorId_idx" ON "DoctorAvailability"("doctorId");

-- CreateIndex
CREATE INDEX "DoctorAvailability_date_idx" ON "DoctorAvailability"("date");

-- CreateIndex
CREATE INDEX "DoctorAvailability_isAvailable_idx" ON "DoctorAvailability"("isAvailable");

-- CreateIndex
CREATE INDEX "CaseAssignment_caseId_idx" ON "CaseAssignment"("caseId");

-- CreateIndex
CREATE INDEX "CaseAssignment_doctorId_idx" ON "CaseAssignment"("doctorId");

-- CreateIndex
CREATE INDEX "CaseAssignment_status_idx" ON "CaseAssignment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "CaseAssignment_caseId_doctorId_role_key" ON "CaseAssignment"("caseId", "doctorId", "role");

-- CreateIndex
CREATE INDEX "DoctorTestimonial_doctorId_idx" ON "DoctorTestimonial"("doctorId");

-- CreateIndex
CREATE INDEX "DoctorTestimonial_rating_idx" ON "DoctorTestimonial"("rating");

-- CreateIndex
CREATE INDEX "DoctorTestimonial_isPublished_idx" ON "DoctorTestimonial"("isPublished");

-- CreateIndex
CREATE INDEX "QuoteRecommendation_quoteId_idx" ON "QuoteRecommendation"("quoteId");

-- CreateIndex
CREATE INDEX "QuoteRecommendation_hospitalId_idx" ON "QuoteRecommendation"("hospitalId");

-- CreateIndex
CREATE INDEX "QuoteRecommendation_createdAt_idx" ON "QuoteRecommendation"("createdAt");

-- CreateIndex
CREATE INDEX "PriceOptimizationAlert_hospitalId_idx" ON "PriceOptimizationAlert"("hospitalId");

-- CreateIndex
CREATE INDEX "PriceOptimizationAlert_acknowledged_idx" ON "PriceOptimizationAlert"("acknowledged");

-- CreateIndex
CREATE INDEX "PriceOptimizationAlert_createdAt_idx" ON "PriceOptimizationAlert"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "TravelCoordination_caseId_key" ON "TravelCoordination"("caseId");

-- CreateIndex
CREATE INDEX "TravelCoordination_caseId_idx" ON "TravelCoordination"("caseId");

-- CreateIndex
CREATE INDEX "TravelCoordination_hospitalId_idx" ON "TravelCoordination"("hospitalId");

-- CreateIndex
CREATE INDEX "TravelCoordination_status_idx" ON "TravelCoordination"("status");

-- CreateIndex
CREATE INDEX "TravelCoordination_arrivalDate_idx" ON "TravelCoordination"("arrivalDate");

-- CreateIndex
CREATE INDEX "RecommendedHotel_hospitalId_idx" ON "RecommendedHotel"("hospitalId");

-- CreateIndex
CREATE INDEX "RecommendedHotel_isPartnerHotel_idx" ON "RecommendedHotel"("isPartnerHotel");

-- CreateIndex
CREATE INDEX "RecommendedHotel_distanceFromHospital_idx" ON "RecommendedHotel"("distanceFromHospital");

-- CreateIndex
CREATE INDEX "CompetitorHospital_hospitalId_idx" ON "CompetitorHospital"("hospitalId");

-- CreateIndex
CREATE INDEX "CompetitorHospital_competitorType_idx" ON "CompetitorHospital"("competitorType");

-- CreateIndex
CREATE INDEX "CompetitorHospital_threatLevel_idx" ON "CompetitorHospital"("threatLevel");

-- CreateIndex
CREATE INDEX "CompetitorPricing_competitorId_idx" ON "CompetitorPricing"("competitorId");

-- CreateIndex
CREATE INDEX "CompetitorPricing_treatmentType_idx" ON "CompetitorPricing"("treatmentType");

-- CreateIndex
CREATE INDEX "WinLossRecord_hospitalId_idx" ON "WinLossRecord"("hospitalId");

-- CreateIndex
CREATE INDEX "WinLossRecord_competitorId_idx" ON "WinLossRecord"("competitorId");

-- CreateIndex
CREATE INDEX "WinLossRecord_outcome_idx" ON "WinLossRecord"("outcome");

-- CreateIndex
CREATE INDEX "WinLossRecord_decisionDate_idx" ON "WinLossRecord"("decisionDate");

-- CreateIndex
CREATE INDEX "CompetitorNews_competitorId_idx" ON "CompetitorNews"("competitorId");

-- CreateIndex
CREATE INDEX "CompetitorNews_newsType_idx" ON "CompetitorNews"("newsType");

-- CreateIndex
CREATE INDEX "CompetitorNews_publishDate_idx" ON "CompetitorNews"("publishDate");

-- CreateIndex
CREATE INDEX "MarketDifferentiator_hospitalId_idx" ON "MarketDifferentiator"("hospitalId");

-- CreateIndex
CREATE INDEX "MarketDifferentiator_category_idx" ON "MarketDifferentiator"("category");

-- CreateIndex
CREATE INDEX "MarketDifferentiator_isUnique_idx" ON "MarketDifferentiator"("isUnique");

-- CreateIndex
CREATE INDEX "SurveyTemplate_hospitalId_idx" ON "SurveyTemplate"("hospitalId");

-- CreateIndex
CREATE INDEX "SurveyTemplate_isActive_idx" ON "SurveyTemplate"("isActive");

-- CreateIndex
CREATE INDEX "SurveyTemplate_surveyType_idx" ON "SurveyTemplate"("surveyType");

-- CreateIndex
CREATE UNIQUE INDEX "Survey_surveyToken_key" ON "Survey"("surveyToken");

-- CreateIndex
CREATE INDEX "Survey_hospitalId_idx" ON "Survey"("hospitalId");

-- CreateIndex
CREATE INDEX "Survey_caseId_idx" ON "Survey"("caseId");

-- CreateIndex
CREATE INDEX "Survey_patientId_idx" ON "Survey"("patientId");

-- CreateIndex
CREATE INDEX "Survey_status_idx" ON "Survey"("status");

-- CreateIndex
CREATE INDEX "Survey_surveyToken_idx" ON "Survey"("surveyToken");

-- CreateIndex
CREATE INDEX "SurveyResponse_surveyId_idx" ON "SurveyResponse"("surveyId");

-- CreateIndex
CREATE INDEX "SurveyResponse_questionType_idx" ON "SurveyResponse"("questionType");

-- CreateIndex
CREATE INDEX "SurveyResponse_npsCategory_idx" ON "SurveyResponse"("npsCategory");

-- CreateIndex
CREATE INDEX "SurveyActionItem_hospitalId_idx" ON "SurveyActionItem"("hospitalId");

-- CreateIndex
CREATE INDEX "SurveyActionItem_status_idx" ON "SurveyActionItem"("status");

-- CreateIndex
CREATE INDEX "SurveyActionItem_severity_idx" ON "SurveyActionItem"("severity");

-- CreateIndex
CREATE INDEX "SurveyActionItem_assignedTo_idx" ON "SurveyActionItem"("assignedTo");

-- CreateIndex
CREATE INDEX "NPSRecord_hospitalId_idx" ON "NPSRecord"("hospitalId");

-- CreateIndex
CREATE INDEX "NPSRecord_year_month_idx" ON "NPSRecord"("year", "month");

-- CreateIndex
CREATE UNIQUE INDEX "NPSRecord_hospitalId_month_year_treatmentType_key" ON "NPSRecord"("hospitalId", "month", "year", "treatmentType");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_paymentId_key" ON "Invoice"("paymentId");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_invoiceNumber_key" ON "Invoice"("invoiceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "IntegrationSettings_provider_key" ON "IntegrationSettings"("provider");

-- CreateIndex
CREATE INDEX "HospitalLead_hospitalId_idx" ON "HospitalLead"("hospitalId");

-- CreateIndex
CREATE INDEX "HospitalLead_status_idx" ON "HospitalLead"("status");

-- CreateIndex
CREATE INDEX "HospitalLead_temperature_idx" ON "HospitalLead"("temperature");

-- CreateIndex
CREATE INDEX "HospitalLead_assignedTo_idx" ON "HospitalLead"("assignedTo");

-- CreateIndex
CREATE INDEX "HospitalLead_score_idx" ON "HospitalLead"("score");

-- CreateIndex
CREATE INDEX "HospitalLead_nextFollowUpAt_idx" ON "HospitalLead"("nextFollowUpAt");

-- CreateIndex
CREATE INDEX "HospitalLead_quoteExpiresAt_idx" ON "HospitalLead"("quoteExpiresAt");

-- CreateIndex
CREATE INDEX "LeadActivity_leadId_idx" ON "LeadActivity"("leadId");

-- CreateIndex
CREATE INDEX "LeadActivity_type_idx" ON "LeadActivity"("type");

-- CreateIndex
CREATE INDEX "LeadActivity_performedAt_idx" ON "LeadActivity"("performedAt");

-- CreateIndex
CREATE INDEX "FollowUpTask_leadId_idx" ON "FollowUpTask"("leadId");

-- CreateIndex
CREATE INDEX "FollowUpTask_caseId_idx" ON "FollowUpTask"("caseId");

-- CreateIndex
CREATE INDEX "FollowUpTask_hospitalId_idx" ON "FollowUpTask"("hospitalId");

-- CreateIndex
CREATE INDEX "FollowUpTask_assignedTo_idx" ON "FollowUpTask"("assignedTo");

-- CreateIndex
CREATE INDEX "FollowUpTask_dueDate_idx" ON "FollowUpTask"("dueDate");

-- CreateIndex
CREATE INDEX "FollowUpTask_status_idx" ON "FollowUpTask"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Referral_referredUserId_key" ON "Referral"("referredUserId");

-- CreateIndex
CREATE UNIQUE INDEX "HospitalUser_userId_key" ON "HospitalUser"("userId");

-- CreateIndex
CREATE INDEX "HospitalUser_hospitalId_idx" ON "HospitalUser"("hospitalId");

-- CreateIndex
CREATE INDEX "CaseHospitalAssignment_caseId_idx" ON "CaseHospitalAssignment"("caseId");

-- CreateIndex
CREATE INDEX "CaseHospitalAssignment_hospitalId_idx" ON "CaseHospitalAssignment"("hospitalId");

-- CreateIndex
CREATE INDEX "CaseHospitalAssignment_status_idx" ON "CaseHospitalAssignment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Treatment_slug_key" ON "Treatment"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Destination_slug_key" ON "Destination"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Hospital_slug_key" ON "Hospital"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "StaticPage_slug_key" ON "StaticPage"("slug");

-- CreateIndex
CREATE INDEX "Notification_userId_idx" ON "Notification"("userId");

-- CreateIndex
CREATE INDEX "Notification_read_idx" ON "Notification"("read");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

-- CreateIndex
CREATE INDEX "Notification_priority_idx" ON "Notification"("priority");

-- CreateIndex
CREATE INDEX "Notification_category_idx" ON "Notification"("category");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationPreference_userId_key" ON "NotificationPreference"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PushSubscription_endpoint_key" ON "PushSubscription"("endpoint");

-- CreateIndex
CREATE INDEX "PushSubscription_userId_idx" ON "PushSubscription"("userId");

-- CreateIndex
CREATE INDEX "PushSubscription_isActive_idx" ON "PushSubscription"("isActive");

-- CreateIndex
CREATE INDEX "QuoteTemplate_hospitalId_idx" ON "QuoteTemplate"("hospitalId");

-- CreateIndex
CREATE INDEX "QuoteTemplate_category_idx" ON "QuoteTemplate"("category");

-- CreateIndex
CREATE INDEX "QuoteTemplate_isActive_idx" ON "QuoteTemplate"("isActive");

-- CreateIndex
CREATE INDEX "QuoteTemplate_approvalStatus_idx" ON "QuoteTemplate"("approvalStatus");

-- CreateIndex
CREATE INDEX "QuoteTemplateVersion_templateId_idx" ON "QuoteTemplateVersion"("templateId");

-- CreateIndex
CREATE INDEX "QuoteTemplateVersion_versionNumber_idx" ON "QuoteTemplateVersion"("versionNumber");

-- CreateIndex
CREATE INDEX "QuotePackage_templateId_idx" ON "QuotePackage"("templateId");

-- CreateIndex
CREATE INDEX "QuotePackage_tier_idx" ON "QuotePackage"("tier");

-- CreateIndex
CREATE INDEX "QuotePackage_displayOrder_idx" ON "QuotePackage"("displayOrder");

-- CreateIndex
CREATE INDEX "PricingRule_templateId_idx" ON "PricingRule"("templateId");

-- CreateIndex
CREATE INDEX "PricingRule_hospitalId_idx" ON "PricingRule"("hospitalId");

-- CreateIndex
CREATE INDEX "PricingRule_ruleType_idx" ON "PricingRule"("ruleType");

-- CreateIndex
CREATE INDEX "PricingRule_isActive_idx" ON "PricingRule"("isActive");

-- CreateIndex
CREATE INDEX "PricingRule_validFrom_validUntil_idx" ON "PricingRule"("validFrom", "validUntil");

-- CreateIndex
CREATE INDEX "CurrencyRate_fromCurrency_toCurrency_idx" ON "CurrencyRate"("fromCurrency", "toCurrency");

-- CreateIndex
CREATE INDEX "CurrencyRate_isActive_idx" ON "CurrencyRate"("isActive");

-- CreateIndex
CREATE INDEX "CurrencyRate_validFrom_validUntil_idx" ON "CurrencyRate"("validFrom", "validUntil");

-- CreateIndex
CREATE UNIQUE INDEX "CurrencyRate_fromCurrency_toCurrency_validFrom_key" ON "CurrencyRate"("fromCurrency", "toCurrency", "validFrom");

-- CreateIndex
CREATE INDEX "CurrencyConversionLog_quoteId_idx" ON "CurrencyConversionLog"("quoteId");

-- CreateIndex
CREATE INDEX "CurrencyConversionLog_caseId_idx" ON "CurrencyConversionLog"("caseId");

-- CreateIndex
CREATE INDEX "CurrencyConversionLog_fromCurrency_toCurrency_idx" ON "CurrencyConversionLog"("fromCurrency", "toCurrency");

-- CreateIndex
CREATE INDEX "CurrencyConversionLog_convertedAt_idx" ON "CurrencyConversionLog"("convertedAt");

-- CreateIndex
CREATE INDEX "GeoPricing_hospitalId_idx" ON "GeoPricing"("hospitalId");

-- CreateIndex
CREATE INDEX "GeoPricing_country_idx" ON "GeoPricing"("country");

-- CreateIndex
CREATE INDEX "GeoPricing_treatmentType_idx" ON "GeoPricing"("treatmentType");

-- CreateIndex
CREATE INDEX "GeoPricing_isActive_idx" ON "GeoPricing"("isActive");

-- CreateIndex
CREATE INDEX "LoyaltyDiscount_hospitalId_idx" ON "LoyaltyDiscount"("hospitalId");

-- CreateIndex
CREATE INDEX "LoyaltyDiscount_isActive_idx" ON "LoyaltyDiscount"("isActive");

-- CreateIndex
CREATE INDEX "Surgeon_hospitalId_idx" ON "Surgeon"("hospitalId");

-- CreateIndex
CREATE INDEX "Surgeon_specialization_idx" ON "Surgeon"("specialization");

-- CreateIndex
CREATE INDEX "Surgeon_isActive_idx" ON "Surgeon"("isActive");

-- CreateIndex
CREATE INDEX "HospitalAvailability_hospitalId_idx" ON "HospitalAvailability"("hospitalId");

-- CreateIndex
CREATE INDEX "HospitalAvailability_resourceType_idx" ON "HospitalAvailability"("resourceType");

-- CreateIndex
CREATE INDEX "HospitalAvailability_surgeonId_idx" ON "HospitalAvailability"("surgeonId");

-- CreateIndex
CREATE INDEX "HospitalAvailability_date_idx" ON "HospitalAvailability"("date");

-- CreateIndex
CREATE INDEX "HospitalAvailability_isAvailable_idx" ON "HospitalAvailability"("isAvailable");

-- CreateIndex
CREATE INDEX "HospitalAvailability_parentPatternId_idx" ON "HospitalAvailability"("parentPatternId");

-- CreateIndex
CREATE INDEX "ResourceBooking_hospitalId_idx" ON "ResourceBooking"("hospitalId");

-- CreateIndex
CREATE INDEX "ResourceBooking_availabilityId_idx" ON "ResourceBooking"("availabilityId");

-- CreateIndex
CREATE INDEX "ResourceBooking_caseId_idx" ON "ResourceBooking"("caseId");

-- CreateIndex
CREATE INDEX "ResourceBooking_surgeonId_idx" ON "ResourceBooking"("surgeonId");

-- CreateIndex
CREATE INDEX "ResourceBooking_bookingDate_idx" ON "ResourceBooking"("bookingDate");

-- CreateIndex
CREATE INDEX "ResourceBooking_status_idx" ON "ResourceBooking"("status");

-- CreateIndex
CREATE INDEX "ResourceBooking_resourceType_idx" ON "ResourceBooking"("resourceType");

-- CreateIndex
CREATE INDEX "PageView_pageType_idx" ON "PageView"("pageType");

-- CreateIndex
CREATE INDEX "PageView_resourceId_idx" ON "PageView"("resourceId");

-- CreateIndex
CREATE INDEX "PageView_resourceSlug_idx" ON "PageView"("resourceSlug");

-- CreateIndex
CREATE INDEX "PageView_viewedAt_idx" ON "PageView"("viewedAt");

-- CreateIndex
CREATE INDEX "PageView_sessionId_idx" ON "PageView"("sessionId");

-- CreateIndex
CREATE INDEX "ActivityEvent_eventType_idx" ON "ActivityEvent"("eventType");

-- CreateIndex
CREATE INDEX "ActivityEvent_resourceType_idx" ON "ActivityEvent"("resourceType");

-- CreateIndex
CREATE INDEX "ActivityEvent_resourceId_idx" ON "ActivityEvent"("resourceId");

-- CreateIndex
CREATE INDEX "ActivityEvent_createdAt_idx" ON "ActivityEvent"("createdAt");

-- CreateIndex
CREATE INDEX "ActivityEvent_isPublic_idx" ON "ActivityEvent"("isPublic");

-- CreateIndex
CREATE INDEX "ActivityEvent_priority_idx" ON "ActivityEvent"("priority");

-- CreateIndex
CREATE UNIQUE INDEX "SocialProofMetric_metricType_key" ON "SocialProofMetric"("metricType");

-- CreateIndex
CREATE INDEX "SocialProofMetric_metricType_idx" ON "SocialProofMetric"("metricType");

-- CreateIndex
CREATE INDEX "SocialProofMetric_resourceType_idx" ON "SocialProofMetric"("resourceType");

-- CreateIndex
CREATE INDEX "SocialProofMetric_resourceId_idx" ON "SocialProofMetric"("resourceId");

-- CreateIndex
CREATE INDEX "SocialProofMetric_lastUpdated_idx" ON "SocialProofMetric"("lastUpdated");

-- CreateIndex
CREATE UNIQUE INDEX "SocialProofMetric_metricType_resourceType_resourceId_key" ON "SocialProofMetric"("metricType", "resourceType", "resourceId");

-- CreateIndex
CREATE INDEX "TrustBadge_type_idx" ON "TrustBadge"("type");

-- CreateIndex
CREATE INDEX "TrustBadge_resourceType_idx" ON "TrustBadge"("resourceType");

-- CreateIndex
CREATE INDEX "TrustBadge_resourceId_idx" ON "TrustBadge"("resourceId");

-- CreateIndex
CREATE INDEX "TrustBadge_isActive_idx" ON "TrustBadge"("isActive");

-- CreateIndex
CREATE INDEX "TrustBadge_displayOrder_idx" ON "TrustBadge"("displayOrder");

-- CreateIndex
CREATE INDEX "VideoTestimonial_status_idx" ON "VideoTestimonial"("status");

-- CreateIndex
CREATE INDEX "VideoTestimonial_treatmentType_idx" ON "VideoTestimonial"("treatmentType");

-- CreateIndex
CREATE INDEX "VideoTestimonial_hospitalId_idx" ON "VideoTestimonial"("hospitalId");

-- CreateIndex
CREATE INDEX "VideoTestimonial_patientCountry_idx" ON "VideoTestimonial"("patientCountry");

-- CreateIndex
CREATE INDEX "VideoTestimonial_featured_idx" ON "VideoTestimonial"("featured");

-- CreateIndex
CREATE INDEX "VideoTestimonial_publishedAt_idx" ON "VideoTestimonial"("publishedAt");

-- CreateIndex
CREATE INDEX "ChatConversation_patientId_idx" ON "ChatConversation"("patientId");

-- CreateIndex
CREATE INDEX "ChatConversation_status_idx" ON "ChatConversation"("status");

-- CreateIndex
CREATE INDEX "ChatConversation_lastMessageAt_idx" ON "ChatConversation"("lastMessageAt");

-- CreateIndex
CREATE INDEX "ChatMessage_conversationId_idx" ON "ChatMessage"("conversationId");

-- CreateIndex
CREATE INDEX "ChatMessage_senderId_idx" ON "ChatMessage"("senderId");

-- CreateIndex
CREATE INDEX "ChatMessage_createdAt_idx" ON "ChatMessage"("createdAt");

-- CreateIndex
CREATE INDEX "ChatParticipant_userId_idx" ON "ChatParticipant"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ChatParticipant_conversationId_userId_key" ON "ChatParticipant"("conversationId", "userId");

-- CreateIndex
CREATE INDEX "QuickReply_category_idx" ON "QuickReply"("category");

-- CreateIndex
CREATE INDEX "QuickReply_isActive_idx" ON "QuickReply"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "_HospitalToTreatment_AB_unique" ON "_HospitalToTreatment"("A", "B");

-- CreateIndex
CREATE INDEX "_HospitalToTreatment_B_index" ON "_HospitalToTreatment"("B");
