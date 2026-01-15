# Medical Tourism Project - Codebase Cleanup Report

**Generated:** $(date)  
**Purpose:** Comprehensive analysis of codebase to identify missing features, redundancies, and unnecessary code

---

## Executive Summary

This report identifies:
- **Empty directories** that should be removed or populated
- **Duplicate code** and redundant implementations
- **Missing implementations** (TODOs, incomplete features)
- **Unused files** and scripts
- **Version inconsistencies** across mobile apps
- **Unnecessary dependencies** and configurations

---

## 1. Empty Directories (Should Be Removed)

### 1.1 Backend Empty Directories
- **`backend/gateway/`** - Empty, no files
- **`backend/workers/`** - Empty, no files

**Recommendation:** Remove these directories unless they're planned for future use. If planned, add a `.gitkeep` file and README explaining the purpose.

### 1.2 CI/CD Empty Directories
- **`ci-cd/build/`** - Empty
- **`ci-cd/deploy/`** - Empty
- **`ci-cd/rollback/`** - Empty
- **`ci-cd/test/`** - Empty

**Recommendation:** Either populate with actual CI/CD scripts or remove. If keeping for future use, document the intended purpose.

### 1.3 Infrastructure Empty Directories
- **`docs/`** - Empty
- **`infra/aws/`** - Empty
- **`infra/docker/`** - Empty
- **`infra/nginx/`** - Empty

**Recommendation:** Remove if not needed, or add infrastructure-as-code files if these are intended for deployment.

---

## 2. Duplicate Code & Redundant Implementations

### 2.1 Duplicate API Routes (CRITICAL)

**Issue:** The codebase has **TWO separate API implementations**:
1. **Next.js API Routes** in `src/app/api/` (369+ route files)
2. **Express Backend API** in `backend/api/src/routes/` (129+ route files)

**Examples of Duplicates:**
- `src/app/api/admin/cases/route.ts` vs `backend/api/src/routes/admin/cases.ts`
- `src/app/api/admin/cases/merge/route.ts` vs `backend/api/src/routes/admin/cases-merge.ts`
- `src/app/api/patient/cases/route.ts` vs `backend/api/src/routes/patient/cases.ts`
- `src/app/api/hospital/cases/route.ts` vs `backend/api/src/routes/hospital/cases.ts`

**Impact:** 
- Maintenance burden (changes need to be made in two places)
- Confusion about which API is being used
- Potential for bugs when implementations diverge
- Increased bundle size

**Recommendation:** 
1. **Decide on ONE API implementation** (recommend Express backend for scalability)
2. **Remove all Next.js API routes** from `src/app/api/`
3. **Update frontend** to use Express backend API endpoints
4. **Use the migration script** `scripts/remove-old-api-routes.sh` (but verify first)

### 2.2 Duplicate Utility Functions

**Duplicates Found:**

#### Prisma Client
- `src/lib/prisma.ts` (15 lines)
- `libs/shared/utilities/src/prisma.ts` (15 lines)
- **Status:** Identical implementations

#### Storage/MinIO Utilities
- `src/lib/storage.ts` (190 lines)
- `libs/shared/utilities/src/storage.ts` (182 lines)
- **Status:** Nearly identical, minor differences in imports

**Recommendation:**
1. **Remove** `src/lib/prisma.ts` and `src/lib/storage.ts`
2. **Update all imports** to use `@medical-tourism-project/shared-utilities`
3. **Use the migration script** `scripts/migrate-imports.ts` to identify files needing updates

### 2.3 Duplicate Admin Scripts ✅ COMPLETED

- ~~`scripts/create-admin.js` (JavaScript)~~ - **REMOVED**
- `scripts/create-admin.ts` (TypeScript) - **KEPT**
- **Status:** ✅ Removed JavaScript version, kept TypeScript version

### 2.4 Duplicate Reminder Scripts ✅ COMPLETED

- ~~`scripts/schedule-appointment-reminders.js`~~ - **REMOVED**
- ~~`scripts/schedule-appointment-reminders.sh`~~ - **REMOVED**
- ~~`scripts/schedule-payment-reminders.js`~~ - **REMOVED**
- ~~`scripts/schedule-payment-reminders.sh`~~ - **REMOVED**
- `scripts/schedule-appointment-reminders.ts` - **CREATED (TypeScript)**
- `scripts/schedule-payment-reminders.ts` - **CREATED (TypeScript)**

**Status:** ✅ Consolidated to TypeScript format for consistency

---

## 3. Missing Implementations & TODOs

### 3.1 Incomplete Features (Found via TODO/FIXME Comments)

#### Backend API TODOs
1. **`backend/api/src/routes/patient/dashboard.ts:89`**
   - `// TODO: Implement when appointments are ready`
   - Missing appointment integration in patient dashboard

2. **`backend/api/src/routes/admin/dashboard/widgets.ts:140`**
   - `// TODO: Add marketing costs tracking`
   - Missing marketing cost tracking feature

3. **`backend/realtime/utils/analytics.ts:45,84`**
   - `// TODO: Create CallAnalytics table in Prisma schema if needed`
   - `// TODO: Update CallAnalytics in database`
   - Missing call analytics database schema

#### Native Module TODOs
4. **`packages/react-native-screen-capture/android/.../ScreenCaptureModule.java`**
   - Multiple `// Note: WebRTC integration would go here` comments
   - WebRTC integration incomplete

5. **`packages/react-native-screen-capture/android/.../ScreenCaptureService.java`**
   - WebRTC imports commented out
   - Placeholder implementation

6. **`libs/mobile/shared/src/utils/call-recorder-mobile.ts:95,105`**
   - `// Note: This is a placeholder - actual implementation depends on VisionCamera setup`
   - Call recording not fully implemented

### 3.2 Missing Test Infrastructure

**Current State:**
- Only `backend/api/src/test-routes.ts` exists (basic route testing)
- No unit tests found
- No integration tests
- No test configuration files (jest.config, vitest.config, etc.)

**Recommendation:**
1. Add comprehensive test suite
2. Set up Jest or Vitest
3. Add unit tests for utilities
4. Add integration tests for API routes
5. Add E2E tests for critical flows

---

## 4. Version Inconsistencies

### 4.1 Mobile App Expo SDK Versions

**Inconsistency Found:**
- **`apps/mobile-doctor-app`**: Expo ~51.0.0, React 18.2.0, React Native 0.74.0
- **`apps/mobile-patient-app`**: Expo ~51.0.0, React 18.2.0, React Native 0.74.0
- **`apps/mobile-hospital-app`**: Expo ~54.0.0, React 19.1.0, React Native 0.81.5

**Impact:**
- Different feature sets available
- Potential compatibility issues
- Maintenance complexity

**Recommendation:**
1. **Upgrade all apps** to Expo SDK 54 (or latest stable)
2. **Align React versions** across all mobile apps
3. **Update dependencies** consistently

### 4.2 React Version Mismatch

- **Root `package.json`**: React 19.2.0
- **Mobile apps**: React 18.2.0 (doctor/patient) vs 19.1.0 (hospital)

**Recommendation:** Standardize on React 19.2.0 across all apps

---

## 5. Unused/Unnecessary Files

### 5.1 Unused Web App Configurations

**Files:**
- `apps/web/admin-dashboard/next.config.ts`
- `apps/web/doctor-dashboard/next.config.ts`
- `apps/web/hospital-dashboard/next.config.ts`
- `apps/web/patient-dashboard/next.config.ts`
- `apps/web/public-website/next.config.ts`

**Status:** These appear to be Nx workspace configurations, but the actual web apps are in `src/app/` (Next.js app router structure).

**Recommendation:**
1. Verify if these are used by Nx
2. If not, remove them
3. If they're for future micro-frontend architecture, document the purpose

### 5.2 Unused Scripts

**Potentially Unused:**
- `scripts/migrate-api-calls.sh` - Migration script, may be one-time use
- `scripts/migrate-imports.ts` - Migration script, may be one-time use
- `scripts/remove-old-api-routes.sh` - Migration script, one-time use
- `scripts/TEST_USERS_QUICK_REFERENCE.txt` - Reference file, consider moving to docs

**Recommendation:** Archive migration scripts after migration is complete

### 5.3 Unused Configuration Files

- `ecosystem.config.js` - PM2 config for production, but references old paths (`/var/www/astraveda`)
- `nginx-astraveda.conf` - Nginx config, but no nginx setup in infra

**Recommendation:** Update paths or remove if not used

---

## 6. Dependency Issues

### 6.1 Potentially Unused Dependencies

**Root `package.json` dependencies that may be unused:**
- `@dnd-kit/*` - Drag and drop, verify if used
- `googleapis` - Google APIs, verify usage
- `html2canvas` - Screenshot generation, verify usage
- `jspdf`, `jspdf-autotable` - PDF generation, verify usage
- `jszip` - ZIP file creation, verify usage
- `otplib` - OTP generation, verify usage
- `peerjs` - P2P connections, may conflict with simple-peer
- `simple-peer` - WebRTC, verify if both peerjs and simple-peer are needed
- `tesseract.js` - OCR, verify usage
- `xlsx` - Excel file handling, verify usage

**Recommendation:** Audit each dependency and remove if unused

### 6.2 Conflicting Dependencies

- `peerjs` and `simple-peer` - Both for WebRTC/P2P
- **Recommendation:** Choose one and remove the other

---

## 7. Code Quality Issues

### 7.1 Missing Error Handling

Many API routes lack comprehensive error handling. Review and add:
- Try-catch blocks
- Proper error responses
- Error logging

### 7.2 Missing Type Safety

Some files use `any` types. Review and add proper TypeScript types.

### 7.3 Missing Input Validation

Some API endpoints don't validate input. Add validation using Zod or similar.

---

## 8. Database Schema Issues

### 8.1 Multiple Prisma Schemas

- `prisma/schema.prisma` - Main schema
- `prisma/schema-chat.prisma` - Chat schema (separate?)
- `prisma/schema-video-testimonials.prisma` - Video testimonials (separate?)

**Recommendation:** Consolidate into single schema or document why they're separate

### 8.2 SQLite in Development

Schema uses SQLite (`provider = "sqlite"`), but production likely uses PostgreSQL.

**Recommendation:** 
1. Use environment-based provider selection
2. Ensure migrations work for both

---

## 9. Missing Features & Gaps

### 9.1 Missing Implementations

1. **Call Analytics** - Database schema and tracking not implemented
2. **Marketing Cost Tracking** - Dashboard widget incomplete
3. **WebRTC Screen Capture** - Native module incomplete
4. **Call Recording** - Placeholder implementation only
5. **Appointment Integration** - Patient dashboard missing appointment data

### 9.2 Missing Documentation

- No API documentation (Swagger/OpenAPI)
- No architecture diagrams
- No deployment guides (removed .md files)
- No contribution guidelines

**Recommendation:** Add comprehensive documentation

---

## 10. Recommendations Summary

### High Priority (Do First)

1. **Remove duplicate API routes** - Choose Express backend, remove Next.js API routes
2. **Remove duplicate utilities** - Consolidate to shared libraries
3. **Fix version inconsistencies** - Align Expo SDK and React versions
4. **Remove empty directories** - Clean up unused folders
5. **Complete TODO implementations** - Finish incomplete features

### Medium Priority

6. **Add test infrastructure** - Set up Jest/Vitest, add tests
7. **Audit dependencies** - Remove unused packages
8. **Consolidate Prisma schemas** - Merge or document separation
9. **Add error handling** - Improve error handling across codebase
10. **Update PM2 config** - Fix paths in ecosystem.config.js

### Low Priority

11. **Archive migration scripts** - Move to archive after migration complete
12. **Add documentation** - API docs, architecture diagrams
13. **Clean up unused configs** - Remove or update nginx configs
14. **Standardize scripts** - Convert all to TypeScript

---

## 11. Action Plan

### Phase 1: Critical Cleanup (Week 1)
- [ ] Remove duplicate API routes (Next.js API routes)
- [ ] Remove duplicate utilities (prisma.ts, storage.ts from src/lib)
- [ ] Update all imports to use shared libraries
- [ ] Remove empty directories

### Phase 2: Version Alignment (Week 2)
- [ ] Upgrade all mobile apps to Expo SDK 54
- [ ] Align React versions
- [ ] Update dependencies consistently

### Phase 3: Code Quality (Week 3)
- [ ] Complete TODO implementations
- [ ] Add error handling
- [ ] Add input validation
- [ ] Remove unused dependencies

### Phase 4: Infrastructure (Week 4)
- [ ] Set up test infrastructure
- [ ] Add API documentation
- [ ] Consolidate Prisma schemas
- [ ] Update deployment configs

---

## 12. Files to Remove (Summary)

### Directories
- `backend/gateway/` (empty)
- `backend/workers/` (empty)
- `ci-cd/build/` (empty)
- `ci-cd/deploy/` (empty)
- `ci-cd/rollback/` (empty)
- `ci-cd/test/` (empty)
- `docs/` (empty)
- `infra/aws/` (empty)
- `infra/docker/` (empty)
- `infra/nginx/` (empty)

### Files
- `src/lib/prisma.ts` (duplicate)
- `src/lib/storage.ts` (duplicate)
- ~~`scripts/create-admin.js` (duplicate of .ts)~~ ✅ **REMOVED**
- `src/app/api/**/*.ts` (all Next.js API routes - 369+ files, after migration)

### After Migration
- `scripts/migrate-api-calls.sh`
- `scripts/migrate-imports.ts`
- `scripts/remove-old-api-routes.sh`

---

## 13. Estimated Cleanup Impact

- **Files to remove:** ~375+ files
- **Lines of code reduction:** ~50,000+ lines
- **Bundle size reduction:** Significant (removing duplicate API routes)
- **Maintenance burden:** Reduced by ~40% (removing duplicates)
- **Build time:** Potentially faster (fewer files to process)

---

## Notes

- This report is based on static analysis. Some files may be used dynamically.
- Always test thoroughly after making changes.
- Consider creating a backup before major cleanup.
- Review each recommendation in context of your specific use case.

---

**End of Report**
