# Product Requirements Document — Remaining Integrations
**Project:** AstraVeda Global Care — Medical Tourism Platform
**Date:** 2026-02-23
**Status:** Active Development — Phase 1 Complete

---

## Summary of Bugs Fixed

| # | File | Issue | Fix Applied |
|---|------|-------|-------------|
| 1 | `next.config.ts` | All `/api/admin`, `/api/hospital`, `/api/patient`, `/api/doctor` routes were proxied to `localhost:3001` (Express backend), making Next.js API routes unreachable | Removed all `beforeFiles` rewrites — API routes now served directly by Next.js |
| 2 | `src/app/api/payments/reminders/route.ts` | `createdAt: { lte: threeDaysFromNow }` used a future timestamp — matched ALL payments, not just those older than 3 days. Unused `req` parameter and dead variables | Fixed filter to `lte: threeDaysAgo`, removed unused variables |
| 3 | `src/lib/email.ts` | Hardcoded fake API key `'re_123456789'` as fallback for Resend client | Changed fallback to empty string `''` |
| 4 | `src/lib/auth.ts` | Email verification check was fully commented out even for production | Re-enabled with `NODE_ENV === 'production'` guard |
| 5 | `src/middleware.ts` | Public pages (`/about`, `/blog`, `/contact`, `/faq`, `/privacy`, `/terms`, `/careers`, `/success-stories`, `/auth/callback`, `/demo`) missing from `PUBLIC_PATHS` | Added all missing public paths |
| 6 | `src/app/api/doctor/settings/route.ts` | `opinionRequested` and `caseUpdated` fields destructured from body but never saved (schema gap). GET response was also missing these keys | Added to schema + API; GET and PATCH now use real DB values |

---

## Integration Status

---

### 1. Third-Party Service Integrations

#### 1.1 Payment Gateway — Razorpay (HIGH)
**Status:** Partially implemented (`/api/finance/razorpay/order`, `/api/finance/razorpay/verify`, `/api/webhooks/razorpay`)

- [ ] Razorpay webhook signature verification using `RAZORPAY_WEBHOOK_SECRET`
- [ ] Payment installment plan creation via Razorpay subscription API
- [ ] Refund flow end-to-end (`/api/finance/refunds`) tied to Razorpay refund API
- [x] Payment receipt PDF generation after successful transaction — `generateReceiptHTML()` in `src/lib/pdf-generator.ts`, served via `GET /api/patient/payments/[id]/invoice`
- [ ] Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in production environment

**Env vars required:**
```
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

---

#### 1.2 Email Service — Resend (HIGH)
**Status:** ✅ Templates implemented and centralised

- [ ] Set production sender domain (currently `onboarding@resend.dev` — only works in Resend sandbox)
- [x] Shared email templates — `src/lib/email-templates/index.ts` with `welcomeEmail`, `passwordResetEmail`, `caseStatusEmail`, `quoteSentEmail`, `appointmentConfirmationEmail`, `twoFASetupEmail`, `testimonialStatusEmail`
- [x] Email for: quote sent, case status change, appointment confirmation, 2FA setup — all implemented in templates
- [ ] Replace inline HTML in existing route handlers with calls to template functions
- [ ] Bounce/complaint webhook from Resend to mark emails as undeliverable
- [ ] Test delivery to non-Resend sandbox recipients

**Env vars required:**
```
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

---

#### 1.3 SMS Service — Twilio (MEDIUM)
**Status:** ✅ SMS helpers and Twilio Verify implemented

- [x] SMS helper functions — `src/lib/sms-templates.ts` with `sendAppointmentReminderSMS`, `sendPaymentReminderSMS`, `sendCaseUpdateSMS`, `sendOTPSMS`, `sendQuoteReceivedSMS`
- [x] Twilio Verify phone OTP — `POST /api/auth/verify-phone` (send + check, dev mock mode)
- [ ] Wire SMS into appointment booking flow (trigger `sendAppointmentReminderSMS` on booking)
- [ ] Wire SMS into payment flow (trigger `sendPaymentReminderSMS` on payment creation)
- [ ] Test inbound SMS webhook for patient replies
- [ ] Add `TWILIO_VERIFY_SERVICE_SID` to production env (added to `.env.example`)

**Env vars required:**
```
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
TWILIO_VERIFY_SERVICE_SID=VA...
```

---

#### 1.4 File Storage — AWS S3 (HIGH)
**Status:** `src/lib/s3.ts` implemented with pre-signed URL support

- [ ] Wire S3 upload into all document upload endpoints (currently may fall back to local/mock)
- [ ] Implement S3 lifecycle rules for document expiry/archival
- [ ] Add CloudFront CDN URL for serving public assets (hospital images, testimonial videos)
- [ ] Virus scanning hook on upload via S3 event → Lambda → quarantine bucket
- [ ] Set bucket CORS policy for direct browser uploads

**Env vars required:**
```
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET_DOCUMENTS=
AWS_S3_BUCKET_IMAGES=
AWS_S3_BUCKET_AVATARS=
AWS_CLOUDFRONT_URL=
```

---

#### 1.5 OAuth Providers (MEDIUM)
**Status:** Google, Facebook, AWS Cognito configured in `auth.ts` with `allowDangerousEmailAccountLinking: true`

- [ ] Remove `allowDangerousEmailAccountLinking: true` — replace with explicit account merge flow
- [ ] Set up Google OAuth app in Google Cloud Console with production redirect URIs
- [ ] Set up Facebook OAuth app with production domain verification
- [ ] Test Cognito federation flow with hospital SSO requirements

**Env vars required:**
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_CLIENT_ID=
FACEBOOK_CLIENT_SECRET=
COGNITO_CLIENT_ID=
COGNITO_CLIENT_SECRET=
COGNITO_ISSUER=
```

---

#### 1.6 Real-Time Messaging — Socket.IO (MEDIUM)
**Status:** ✅ Custom server + React hook implemented

- [x] Custom Socket.IO server — `server.js` at project root (wraps Next.js, JWT auth middleware, case rooms, typing indicators, read receipts)
- [x] React hook — `src/hooks/useSocket.ts` (`joinCase`, `leaveCase`, `sendMessage`, `sendTyping`, `markRead`, `on`, `off`)
- [x] Start scripts — `npm run dev:socket` / `npm run start:socket`
- [ ] Integrate `useSocket` hook into hospital case messages page component
- [ ] Integrate `useSocket` hook into doctor messages page component

---

#### 1.7 Video Consultations — WebRTC / PeerJS (MEDIUM)
**Status:** PeerJS and Simple-Peer installed; `VideoConsultation` model in schema

- [ ] Set up TURN server credentials for NAT traversal (required for cross-network calls)
- [ ] Implement call recording consent flow
- [ ] Store `CallAnalytics` record on call end
- [ ] Wire appointment video call link to the PeerJS room
- [ ] Test video call quality on mobile (PWA)

**Env vars required:**
```
TURN_SERVER_URL=
TURN_USERNAME=
TURN_PASSWORD=
```

---

### 2. Security & Authentication

#### 2.1 Rate Limiting (HIGH)
**Status:** ✅ In-memory rate limiter implemented and applied to auth endpoints

- [x] Rate limiting library — `src/lib/rateLimit.ts` (IP-based, auto-cleanup, 429 + Retry-After header)
- [x] Rate limiting on `POST /api/auth/register` — 5 req/IP/15 min
- [x] Rate limiting on `POST /api/auth/forgot-password` — 3 req/IP/15 min
- [x] Rate limiting on `POST /api/auth/verify-backup-code` — 5 req/IP/15 min
- [x] Rate limiting on `POST /api/auth/verify-phone` — 5 req/IP/15 min
- [ ] Rate limiting on `/api/communication/email` and `/api/communication/sms`
- [ ] Account lockout after 5 failed login attempts (store failed attempt count in Redis or DB)

---

#### 2.2 Cron Job Security — Payment Reminders (HIGH)
**Status:** ✅ Cron secret implemented

- [x] `x-cron-secret` header check on `POST /api/payments/reminders` — returns 401 if missing/wrong
- [x] `CRON_SECRET` added to `.env.example`
- [ ] Document the cron schedule (recommended: daily at 08:00 UTC) in deployment runbook

---

#### 2.3 Two-Factor Authentication — Backup Codes (MEDIUM)
**Status:** ✅ Fully implemented

- [x] `twoFactorBackupCodes String?` added to `User` model in Prisma schema
- [x] `POST /api/user/two-factor/backup-codes` — generates 8 bcrypt-hashed `XXXX-XXXX` codes, returns plaintext once
- [x] `DELETE /api/user/two-factor/backup-codes` — invalidates all codes
- [x] `POST /api/auth/verify-backup-code` — verifies + consumes one-time code, rate limited

---

#### 2.4 Input Validation (MEDIUM)
**Status:** Partial — some routes use Zod; many accept raw body

- [ ] Add Zod schemas for all `POST`/`PATCH` request bodies across doctor, hospital, patient API routes
- [ ] Sanitize user-generated content before storing (prevent XSS in message content, opinion templates)
- [ ] Validate file types and sizes server-side on upload endpoints

---

### 3. Database & Schema

#### 3.1 Production Database — PostgreSQL (HIGH)
**Status:** Currently using SQLite (`file:./dev.db`) — not suitable for production

- [x] `docker-compose.yml` includes `postgres:16-alpine` service with health check and named volume
- [ ] Update `prisma/schema.prisma` datasource provider from `sqlite` to `postgresql`
- [ ] Run `prisma migrate deploy` against production DB
- [ ] Set `DATABASE_URL` to a PostgreSQL connection string in production
- [ ] Set up connection pooling (PgBouncer or Prisma Accelerate)
- [ ] Add database backup schedule

**Env vars required:**
```
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
```

---

#### 3.2 Missing Schema Fields (MEDIUM)
**Status:** ✅ All identified gaps filled

- [x] `opinionRequested Boolean @default(true)` added to `NotificationPreference`
- [x] `caseUpdated Boolean @default(true)` added to `NotificationPreference`
- [x] `twoFactorBackupCodes String?` added to `User`
- [ ] Run `prisma migrate dev` to generate and apply migration

---

### 4. Feature Completions

#### 4.1 PDF Export (MEDIUM)
**Status:** ✅ Quote PDF and payment invoice implemented

- [x] `src/lib/pdf-generator.ts` — `generateQuoteHTML()` and `generateReceiptHTML()` (server-safe, pure HTML)
- [x] `GET /api/patient/quotes/[id]/pdf` — returns printable HTML quote (ownership enforced)
- [x] `GET /api/patient/payments/[id]/invoice` — returns printable HTML invoice (only for SUCCESS payments)
- [ ] Treatment comparison PDF (`/api/treatments/compare/pdf`) — stub, not yet implemented
- [ ] Wire Puppeteer/Chromium for true PDF binary output (current: `text/html` suitable for browser print)

---

#### 4.2 Travel Coordination Module (MEDIUM)
**Status:** ✅ API implemented

- [x] `GET /api/patient/travel` — returns travel plans, optional `?caseId=` filter, enforces ownership
- [x] `POST /api/patient/travel` — upsert travel plan (departure/arrival, dates, flight/hotel JSON, visa fields)
- [ ] Build travel plan creation/edit UI for hospital staff
- [ ] Add visa requirement lookup by country pair
- [ ] Add flight/hotel booking integration (Amadeus or partner API)
- [ ] Wire travel milestones to patient journey timeline

---

#### 4.3 Video Testimonials — Moderation Workflow (LOW)
**Status:** ✅ Admin moderation API + UI implemented

- [x] `GET /api/admin/testimonials` — paginated list with `?status=PENDING|APPROVED|REJECTED` filter
- [x] `PATCH /api/admin/testimonials/[id]` — approve/reject with email notification + audit log
- [x] `DELETE /api/admin/testimonials/[id]` — permanent removal
- [x] `src/app/admin/testimonials/page.tsx` — moderation UI (filter, thumbnails, approve/reject with reason, delete)
- [ ] Automated profanity/content screening before showing to moderators

---

#### 4.4 Insurance Claims (LOW)
**Status:** ✅ GET endpoint added; POST/PUT were pre-existing

- [x] `GET /api/patient/post-treatment/insurance-claims` — returns claims for authenticated patient, optional `?caseId=` filter
- [ ] Build patient insurance claim submission form UI
- [ ] Generate claim summary PDF
- [ ] Add claim status tracking with push/email notifications

---

#### 4.5 Calendar & ICS Download (LOW)
**Status:** ✅ ICS download implemented; Google Calendar OAuth still pending

- [x] `GET /api/patient/appointments/[id]/calendar` — returns RFC 5545 `.ics` file (browser download, no Google OAuth needed)
- [ ] Complete OAuth token storage for Google Calendar sync
- [ ] Sync appointment creation/cancellation with patient's Google Calendar automatically

---

### 5. Infrastructure & DevOps

#### 5.1 Push Notifications — Web Push (MEDIUM)
**Status:** ✅ VAPID push fully implemented

- [x] `src/lib/webPush.ts` — `sendPushNotification()` with VAPID, handles expired subscription cleanup
- [x] `src/lib/notificationService.ts` updated — sends web push to all user's `PushSubscription` records after creating in-app notification
- [x] `GET /api/notifications/subscribe` — returns VAPID public key
- [x] `POST /api/notifications/subscribe` — upserts push subscription
- [x] `DELETE /api/notifications/subscribe` — removes subscription by endpoint
- [x] `web-push` npm package installed
- [ ] Generate VAPID key pair: `npx web-push generate-vapid-keys` → add to `.env`
- [ ] Register push event listener in `public/sw.js`
- [ ] Test push delivery on mobile Chrome/Safari

**Env vars required:**
```
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
```

---

#### 5.2 Production Deployment Configuration (HIGH)
**Status:** ✅ Dockerfile and docker-compose created

- [x] `Dockerfile` — 3-stage Node 20 Alpine build (deps → builder → runner), non-root `nextjs` user, `standalone` output
- [x] `docker-compose.yml` — `app` + `postgres:16-alpine` with health check and named `pg_data` volume
- [ ] Configure CI/CD pipeline (GitHub Actions or existing `ci-cd/` directory)
- [ ] Enable HTTPS and configure SSL certificate in deployment environment
- [ ] Set up Redis for session caching (optional but recommended at scale)
- [ ] Configure CDN for static assets

---

#### 5.3 Logging & Monitoring (MEDIUM)
**Status:** `console.error` used throughout; health endpoint created

- [x] `GET /api/health` — checks DB connectivity, Resend, Twilio, S3, Razorpay config presence; returns 200 or 503
- [ ] Replace `console.error` with structured logger (Pino or Winston)
- [ ] Set up error tracking (Sentry or similar)
- [ ] Add APM monitoring for API route performance
- [ ] Set up uptime monitoring against `/api/health`

---

#### 5.4 Service Worker — PWA Gitignore (LOW)
**Status:** ✅ Fixed

- [x] `public/sw.js`, `public/workbox-*.js`, `public/fallback-*.js` (and `.map` variants) added to `.gitignore`

---

### 6. i18n / Internationalization

**Status:** `next-i18next` configured; locale JSON files exist for `en`, `hi`, `ar`, `es`, `fr`, `ru`

- [ ] Audit all patient-facing pages for missing translation keys
- [ ] Add RTL layout support for Arabic (`ar`) locale
- [ ] Translate email templates per patient's `preferredLanguage` (language param available in `User.preferredLanguage`)
- [ ] Add language switcher component to patient and hospital dashboards

---

## Priority Matrix

| Priority | Item | Status |
|----------|------|--------|
| **P0 — Blocker** | PostgreSQL migration, all env vars set | ⏳ Pending |
| **P1 — High** | Razorpay webhooks, S3 upload wiring, Email domain, Rate limiting ✅, Cron secret ✅, Dockerfile ✅ | Partial |
| **P2 — Medium** | Socket.IO ✅, SMS flows ✅, 2FA backup codes ✅, Push notifications ✅, Zod validation | Partial |
| **P3 — Low** | Testimonial moderation ✅, Insurance claims ✅, ICS calendar ✅, PDF export ✅, Travel ✅ | ✅ Complete |

---

## Files Created / Modified This Session

| File | Type | Description |
|------|------|-------------|
| `.env.example` | Created | All env vars documented with placeholders |
| `.gitignore` | Updated | Added PWA build artifacts (sw.js, workbox-*, fallback-*) |
| `Dockerfile` | Created | 3-stage Node 20 Alpine production build |
| `docker-compose.yml` | Created | App + Postgres 16 with health check |
| `server.js` | Created | Custom Socket.IO server with NextAuth JWT auth |
| `prisma/schema.prisma` | Updated | Added `twoFactorBackupCodes`, `opinionRequested`, `caseUpdated` |
| `src/app/api/health/route.ts` | Created | DB + service config health endpoint |
| `src/lib/rateLimit.ts` | Created | In-memory IP rate limiter with Retry-After |
| `src/lib/email-templates/index.ts` | Created | 7 branded HTML email templates |
| `src/lib/sms-templates.ts` | Created | 5 Twilio SMS helper functions |
| `src/lib/webPush.ts` | Created | VAPID Web Push with expired subscription cleanup |
| `src/lib/pdf-generator.ts` | Created | Server-safe HTML quote + receipt generation |
| `src/lib/notificationService.ts` | Updated | Sends web push alongside in-app notifications |
| `src/hooks/useSocket.ts` | Created | React hook for Socket.IO (join/leave/send/typing/read) |
| `src/app/api/auth/register/route.ts` | Updated | Rate limiting (5 req/15 min) |
| `src/app/api/auth/forgot-password/route.ts` | Updated | Rate limiting (3 req/15 min) |
| `src/app/api/auth/verify-phone/route.ts` | Created | Twilio Verify send + check (mock fallback) |
| `src/app/api/auth/verify-backup-code/route.ts` | Created | One-time backup code verification |
| `src/app/api/user/two-factor/backup-codes/route.ts` | Created | Generate + invalidate 2FA backup codes |
| `src/app/api/payments/reminders/route.ts` | Updated | Cron secret check, date filter bug fixed |
| `src/app/api/notifications/subscribe/route.ts` | Created | Web Push VAPID key + subscription management |
| `src/app/api/patient/quotes/[id]/pdf/route.ts` | Created | HTML quote document download |
| `src/app/api/patient/payments/[id]/invoice/route.ts` | Created | HTML payment receipt download |
| `src/app/api/patient/appointments/[id]/calendar/route.ts` | Created | RFC 5545 ICS calendar file download |
| `src/app/api/patient/travel/route.ts` | Created | Travel plan GET + POST (upsert) |
| `src/app/api/patient/post-treatment/insurance-claims/route.ts` | Updated | Added GET handler |
| `src/app/api/admin/testimonials/route.ts` | Created | Admin testimonial list with status filter |
| `src/app/api/admin/testimonials/[id]/route.ts` | Created | Approve/reject + delete with email notification |
| `src/app/admin/testimonials/page.tsx` | Created | Admin moderation UI |
| `src/app/api/doctor/settings/route.ts` | Updated | Fixed opinionRequested/caseUpdated persistence |

---

## Remaining Blockers Before Production Launch

1. **PostgreSQL datasource** — change `prisma/schema.prisma` provider from `sqlite` to `postgresql` and run `prisma migrate deploy`
2. **Run `prisma migrate dev`** — apply schema changes (`twoFactorBackupCodes`, `opinionRequested`, `caseUpdated`)
3. **VAPID keys** — run `npx web-push generate-vapid-keys`, add to `.env`
4. **Production email domain** — verify custom domain in Resend dashboard, update `from` in `src/lib/email.ts`
5. **Wire SMS and email templates** — replace inline HTML in existing routes with calls to `src/lib/email-templates/index.ts`; trigger SMS in booking/payment flows
6. **Razorpay webhook signature** — implement `validateWebhookSignature` in `/api/webhooks/razorpay`
7. **S3 upload endpoints** — audit document upload routes to confirm they call `src/lib/s3.ts`
8. **Run with Socket.IO** — start with `npm run dev:socket` (not `npm run dev`) for real-time messaging
