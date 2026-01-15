# API Migration Progress - Next.js to Express Backend

**Last Updated:** $(date)

## Migration Status

### ✅ Completed Migrations

#### Auth Routes
- ✅ `/api/auth/register` - User registration
- ✅ `/api/auth/change-password` - Password change
- ✅ `/api/auth/verify-password` - Password verification
- ✅ `/api/auth/login` - Already existed
- ✅ `/api/auth/logout` - Already existed
- ✅ `/api/auth/me` - Already existed

#### Webhooks
- ✅ `/api/webhooks/razorpay` - Razorpay payment webhook handler

#### Admin Routes
- ✅ `/api/admin/system-status` - System health checks

### 🔄 In Progress

Currently migrating additional routes...

### ⏳ Pending Migration

#### Critical Routes (High Priority)
- ✅ `/api/admin/refunds` - Refund management
- ✅ `/api/admin/refunds/[id]/process` - Process refund
- ✅ `/api/admin/maintenance/backfill-ids` - Maintenance operations
- ✅ `/api/admin/dashboard/daily-tasks` - Daily tasks
- ✅ `/api/admin/dashboard/charts` - Dashboard charts
- ✅ `/api/admin/cases/duplicates` - Duplicate case detection
- ✅ `/api/admin/cases/[id]/export` - Case export
- ✅ `/api/admin/cases/[id]/intervention` - Case intervention
- ✅ `/api/admin/cases/[id]/hospitals` - Case hospitals
- ✅ `/api/admin/cases/[id]/hospitals/ranked` - Ranked hospitals
- ✅ `/api/admin/cases/[id]/history` - Case history
- ✅ `/api/admin/cases/[id]/moderation` - Case moderation
- ✅ `/api/admin/cases/[id]/quotes` - Case quotes
- ✅ `/api/admin/users/[id]/override` - User override
- ✅ `/api/admin/hospitals/[id]/performance` - Hospital performance
- ✅ `/api/admin/hospitals/performance/recalculate` - Recalculate performance
- ✅ `/api/admin/documents/templates` - Document templates
- ✅ `/api/admin/audit` - Audit logs

#### Patient Routes
- ✅ `/api/patient/complete-profile` - Complete profile
- ✅ `/api/patient/post-treatment/feedback` - Post-treatment feedback
- ✅ `/api/patient/messages/support` - Support messages
- ✅ `/api/patient/cases/[id]/comments` - Case comments
- ✅ `/api/patient/cases/[id]/cancel` - Cancel case
- ✅ `/api/patient/cases/[id]/documents/download-zip` - Download documents zip
- ✅ `/api/patient/documents/requests` - Document requests
- ✅ `/api/patient/journey` - Patient journey
- ✅ `/api/patient/payments/reminders` - Payment reminders
- ✅ `/api/patient/quotes/[id]/accept` - Accept quote
- ✅ `/api/patient/quotes/[id]/reject` - Reject quote

#### Hospital Routes
- ✅ `/api/hospital/reports` - Reports
- ✅ `/api/hospital/reports/custom` - Custom reports
- ✅ `/api/hospital/reports/custom/export` - Export custom reports
- ✅ `/api/hospital/analytics/stream` - Analytics stream
- ✅ `/api/hospital/cases/[id]/quotes` - Case quotes
- ✅ `/api/hospital/cases/[id]/assignments` - Case assignments
- ✅ `/api/hospital/cases/bulk` - Bulk case operations
- ✅ `/api/hospital/doctors/[id]/assign` - Assign doctor

#### Doctor Routes
- ✅ `/api/doctor/notifications/[id]/read` - Mark notification as read (supports both PUT and PATCH)

#### Other Routes
- ✅ `/api/treatment-recommendations` - Treatment recommendations
- ✅ `/api/hospitals/[slug]/doctors` - Hospital doctors by slug
- ✅ `/api/documents/[id]/history` - Document history
- ✅ `/api/documents/upload` - Document upload

## Migration Notes

### Express Middleware Requirements
- Webhook routes need raw body parsing for signature verification
- All routes use Express Router
- Authentication via `authenticate` middleware
- Authorization via `requireAdmin`, `requireRole` middleware

### Shared Utilities Used
- `@medical-tourism-project/shared-utilities` - Prisma, email, notifications, etc.
- `@medical-tourism-project/shared-auth` - Authentication utilities
- `@medical-tourism-project/shared-constants` - Constants and enums

### Next Steps
1. Continue migrating critical routes
2. Update frontend API client to use Express backend endpoints
3. Test all migrated routes
4. Remove Next.js API routes after verification

## Files Modified

### New Files Created
- `backend/api/src/routes/auth/register.ts`
- `backend/api/src/routes/auth/change-password.ts`
- `backend/api/src/routes/auth/verify-password.ts`
- `backend/api/src/routes/webhooks/razorpay.ts`
- `backend/api/src/routes/webhooks/index.ts`
- `backend/api/src/routes/admin/system-status.ts`
- `backend/api/src/routes/admin/dashboard/daily-tasks.ts`
- `backend/api/src/routes/admin/dashboard/charts.ts`
- `backend/api/src/routes/admin/maintenance.ts`
- `backend/api/src/routes/treatment-recommendations.ts`
- `backend/api/src/routes/hospitals.ts`
- `backend/api/src/routes/documents.ts`
- `backend/api/src/routes/patient/complete-profile.ts`
- `backend/api/src/routes/patient/messages-support.ts`
- `backend/api/src/routes/patient/cases-comments.ts`
- `backend/api/src/routes/patient/cases-cancel.ts`
- `backend/api/src/routes/patient/cases-download-zip.ts`
- `backend/api/src/routes/patient/payments-reminders.ts`
- `backend/api/src/routes/hospital/reports.ts`
- `backend/api/src/routes/hospital/reports-custom.ts`
- `backend/api/src/routes/hospital/reports-custom-export.ts`
- `backend/api/src/routes/hospital/analytics-stream.ts`
- `backend/api/src/routes/hospital/cases-assignments.ts`
- `backend/api/src/routes/hospital/cases-bulk.ts`
- `backend/api/src/routes/hospital/doctors-assign.ts`
- `backend/api/src/routes/admin/cases-duplicates.ts`
- `backend/api/src/routes/admin/cases-export.ts`
- `backend/api/src/routes/admin/cases-intervention.ts`
- `backend/api/src/routes/admin/cases-hospitals.ts`
- `backend/api/src/routes/admin/cases-hospitals-ranked.ts`
- `backend/api/src/routes/admin/cases-history.ts`
- `backend/api/src/routes/admin/cases-moderation.ts`
- `backend/api/src/routes/admin/cases-quotes.ts`
- `backend/api/src/routes/admin/users-override.ts`
- `backend/api/src/routes/admin/hospitals-performance.ts`
- `backend/api/src/routes/admin/documents-templates.ts`
- `backend/api/src/routes/admin/audit.ts`

### Files Modified
- `backend/api/src/routes/auth/index.ts` - Added new auth routes
- `backend/api/src/routes/admin/index.ts` - Added system-status, dashboard (daily-tasks, charts), maintenance routes, and all new case/user/hospital/document/audit routes
- `backend/api/src/routes/doctor/notifications.ts` - Added PATCH support for mark as read
- `backend/api/src/routes/hospital/index.ts` - Added reports, analytics-stream, cases-assignments, cases-bulk, and doctors-assign routes
- `backend/api/src/app.ts` - Added webhooks, treatment-recommendations, hospitals, and documents routes
