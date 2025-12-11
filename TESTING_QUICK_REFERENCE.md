# Testing Quick Reference Guide
## Must-Have Features Testing Checklist

**Quick Reference for QA Team**

---

## 10 Must-Have Features

1. ✅ **User Authentication & Authorization**
2. ✅ **Patient Registration & Profile Management**
3. ✅ **Case Creation & Management**
4. ✅ **Quote Management**
5. ✅ **Document Management**
6. ✅ **Payment Processing**
7. ✅ **Messaging & Communication**
8. ✅ **Appointment Booking**
9. ✅ **Admin Dashboard (Basic)**
10. ✅ **Hospital Portal (Basic)**

---

## Critical Test Cases Summary

### Feature 1: Authentication (5 Test Cases)
- TC-AUTH-001: User Registration
- TC-AUTH-002: User Login
- TC-AUTH-003: Password Reset
- TC-AUTH-004: Role-Based Access Control
- TC-AUTH-005: Session Management

### Feature 2: Patient Profile (3 Test Cases)
- TC-PROF-001: Profile Creation
- TC-PROF-002: Profile Update
- TC-PROF-003: Medical History Management

### Feature 3: Case Management (4 Test Cases)
- TC-CASE-001: Treatment Plan Request
- TC-CASE-002: Case Listing
- TC-CASE-003: Case Status Updates
- TC-CASE-004: Case Assignment

### Feature 4: Quote Management (4 Test Cases)
- TC-QUOTE-001: Quote Creation
- TC-QUOTE-002: Quote Comparison
- TC-QUOTE-003: Quote Acceptance/Rejection
- TC-QUOTE-004: Quote PDF Generation

### Feature 5: Document Management (4 Test Cases)
- TC-DOC-001: Document Upload
- TC-DOC-002: Document Viewing
- TC-DOC-003: Document Versioning
- TC-DOC-004: Document Expiry Tracking

### Feature 6: Payment Processing (3 Test Cases)
- TC-PAY-001: Payment Gateway Integration
- TC-PAY-002: Invoice Generation
- TC-PAY-003: Payment History

### Feature 7: Messaging (3 Test Cases)
- TC-MSG-001: Real-Time Chat
- TC-MSG-002: Email Notifications
- TC-MSG-003: SMS Notifications

### Feature 8: Appointments (4 Test Cases)
- TC-APT-001: Appointment Creation
- TC-APT-002: Appointment Rescheduling
- TC-APT-003: Appointment Cancellation
- TC-APT-004: Appointment Reminders

### Feature 9: Admin Dashboard (3 Test Cases)
- TC-ADMIN-001: Dashboard Overview
- TC-ADMIN-002: Case Management
- TC-ADMIN-003: Patient Management

### Feature 10: Hospital Portal (3 Test Cases)
- TC-HOSP-001: Hospital Registration
- TC-HOSP-002: Hospital Dashboard
- TC-HOSP-003: Case Assignment View

**Total: 36 Core Test Cases**

---

## Test Data Quick Reference

### Test Users
```
Super Admin: admin@test.com / Admin123!
Staff: staff@test.com / Staff123!
Patient: patient@test.com / Patient123!
Hospital: hospital@test.com / Hospital123!
```

### Test Cases Status Flow
```
NEW → QUOTE_SHARED → IN_PROGRESS → CLOSED
```

### Test Quote Status Flow
```
PENDING → ACCEPTED/REJECTED
```

### Test Payment Status Flow
```
PENDING → SUCCESS/FAILED
```

---

## Critical Edge Cases to Always Test

### Authentication
- ❌ Duplicate email registration
- ❌ Wrong password
- ❌ Expired session
- ❌ Unauthorized route access

### Case Management
- ❌ Incomplete form submission
- ❌ Invalid file uploads
- ❌ Concurrent status updates
- ❌ Missing required fields

### Payment
- ❌ Payment failure
- ❌ Payment cancellation
- ❌ Duplicate payments
- ❌ Webhook failures

### Documents
- ❌ File too large (>10MB)
- ❌ Invalid file types
- ❌ Corrupted files
- ❌ Expired documents

---

## Performance Benchmarks

### Page Load Times
- Homepage: <2 seconds
- Dashboard: <3 seconds
- Case List: <2 seconds
- Case Detail: <2 seconds

### API Response Times
- All APIs: <1 second
- Database Queries: <500ms

### Real-Time Features
- Chat Messages: <1 second delivery
- Notifications: <2 seconds delivery

---

## Security Testing Checklist

- [ ] SQL Injection prevention
- [ ] XSS prevention
- [ ] CSRF protection
- [ ] Authentication bypass attempts
- [ ] Session hijacking prevention
- [ ] Data encryption
- [ ] Secure file uploads
- [ ] API rate limiting

---

## Browser Compatibility

### Desktop
- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

### Mobile
- ✅ iOS Safari
- ✅ Chrome Mobile
- ✅ Samsung Internet

---

## Test Environment Setup

### Prerequisites
```bash
# Install dependencies
npm install

# Setup database
npx prisma generate
npx prisma db push

# Seed test data
npm run seed

# Start test server
npm run dev
```

### Environment Variables
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="test-secret"
NEXTAUTH_URL="http://localhost:3000"
RESEND_API_KEY="test-key"
TWILIO_ACCOUNT_SID="test-sid"
RAZORPAY_KEY_ID="test-key"
```

---

## Bug Severity Quick Guide

### P0 - Critical (Fix Immediately)
- System crash
- Data loss
- Security breach
- Payment failure

### P1 - High (Fix in Current Sprint)
- Core feature broken
- Data corruption
- Authentication failure

### P2 - Medium (Fix in Next Sprint)
- Feature partially broken
- UI issues
- Minor data issues

### P3 - Low (Fix When Possible)
- UI polish
- Minor bugs
- Enhancements

---

## Test Execution Order

### Phase 1: Critical Features (Week 1)
1. Authentication (TC-AUTH-001 to 005)
2. Case Creation (TC-CASE-001)
3. Quote Creation (TC-QUOTE-001)
4. Payment Processing (TC-PAY-001)

### Phase 2: Core Features (Week 2)
5. Document Management (TC-DOC-001 to 004)
6. Messaging (TC-MSG-001 to 003)
7. Appointments (TC-APT-001 to 004)

### Phase 3: Portal Features (Week 3)
8. Admin Dashboard (TC-ADMIN-001 to 003)
9. Hospital Portal (TC-HOSP-001 to 003)
10. Patient Profile (TC-PROF-001 to 003)

### Phase 4: Integration & Performance (Week 4)
11. End-to-End Flow (TC-INT-001)
12. Performance Testing (TC-PERF-001 to 002)
13. Security Testing (TC-SEC-001 to 003)

---

## Common Test Scenarios

### Happy Path
1. User registers → Logs in → Creates case → Receives quote → Makes payment → Books appointment → Completes treatment

### Error Handling
1. Invalid input → Error message displayed
2. Network failure → Retry mechanism
3. Service unavailable → Graceful degradation

### Edge Cases
1. Empty states → Proper messaging
2. Large datasets → Pagination works
3. Concurrent actions → No data corruption

---

## Quick Test Commands

```bash
# Run all tests
npm test

# Run specific test suite
npm test -- --grep "Authentication"

# Run with coverage
npm test -- --coverage

# Run E2E tests
npm run test:e2e

# Check linting
npm run lint

# Type checking
npx tsc --noEmit
```

---

## Test Report Template

**Test Case:** TC-XXX-XXX  
**Feature:** [Feature Name]  
**Status:** ✅ Pass / ❌ Fail / ⚠️ Blocked  
**Notes:** [Any notes]  
**Screenshots:** [Links if failed]

---

## Contact & Support

For testing questions or issues:
- **QA Lead:** [Name]
- **Dev Team:** [Contact]
- **Test Environment:** [URL]
- **Bug Tracker:** [Link]

---

**Last Updated:** December 2024  
**Version:** 1.0

