# Hospital Management Module - Super Admin App

## Overview
Complete hospital management system with onboarding workflow, performance tracking, and administrative controls.

## Features Implemented

### 1. Hospital Onboarding ✅

#### Hospital KYC
- KYC status tracking (NOT_SUBMITTED, PENDING, APPROVED, REJECTED)
- Document viewing and review
- Approve/Reject actions with reason tracking
- Status badges with color coding

#### License & Accreditation Verification
- License verification status
- Accreditation verification status
- Verification workflow with notes
- Status indicators

#### MoU Upload & Approval
- MoU document upload tracking
- Approval workflow
- Rejection with reason
- Document viewing capability

#### Rate Card Approval
- Rate card submission tracking
- Approval workflow
- Rejection with reason
- Financial review process

#### Go-Live Control
- Go-live status (PENDING, APPROVED, LIVE, SUSPENDED)
- Approval workflow
- One-click go-live approval
- Status tracking

### 2. Hospital Performance ✅

#### Performance Metrics
- **Cases Received**: Total cases assigned
- **Cases Converted**: Successfully converted cases
- **Conversion Rate**: Percentage calculation
- **Average Response Time**: In hours
- **Cancellation Rate**: Percentage with color coding
- **Revenue Generated**: Total revenue in thousands
- **Patient Feedback Score**: 1-5 star rating

#### Visualizations
- Cases Received vs Converted bar chart
- Performance cards with icons
- Color-coded metrics (green for good, red for issues)

### 3. Controls ✅

#### Suspend / Activate Hospital
- Suspend hospital with required reason
- Activate suspended hospital
- Status change tracking
- Confirmation dialogs

#### Restrict Certain Treatments
- Treatment restriction list
- Restrict treatment with reason
- Remove restriction
- Visual indicators for restricted treatments
- Reason tracking

#### SLA Penalty Tagging
- Tag SLA penalties (RESPONSE_TIME, CANCELLATION, QUALITY_ISSUE)
- Penalty amount input
- Case ID linking
- Reason required
- Penalty status tracking (PENDING, APPLIED, WAIVED)
- Penalty history display

## Screens Structure

```
/(pages)/
├── hospitals.tsx              # Hospital master list
└── hospitals/
    └── [id].tsx               # Hospital detail with onboarding & performance
```

## API Services

### `hospitalsService`
- `getAll()` - Get paginated hospital list with filters
- `getById()` - Get hospital detail with performance and controls
- `approveKYC()` - Approve hospital KYC
- `rejectKYC()` - Reject KYC with reason
- `verifyLicense()` - Verify license with notes
- `verifyAccreditation()` - Verify accreditation with notes
- `approveMOU()` - Approve MoU document
- `rejectMOU()` - Reject MoU with reason
- `approveRateCard()` - Approve rate card
- `rejectRateCard()` - Reject rate card with reason
- `approveGoLive()` - Approve hospital go-live
- `suspendHospital()` - Suspend hospital with reason
- `activateHospital()` - Activate hospital
- `restrictTreatment()` - Restrict treatment with reason
- `unrestrictTreatment()` - Remove treatment restriction
- `tagSLAPenalty()` - Tag SLA penalty

## Key Features

### Hospital List Screen
- Search by name, country
- Status filters (ALL, ACTIVE, SUSPENDED, PENDING_APPROVAL)
- Onboarding status indicators
- Verification status icons (KYC, License, MoU, Rate Card)
- Go-live badge
- Pull-to-refresh

### Hospital Detail Screen
- Complete onboarding workflow
- Document viewing modals
- Performance metrics dashboard
- Visual charts for case conversion
- Control panels for:
  - Hospital status (Suspend/Activate)
  - Treatment restrictions
  - SLA penalties

### Onboarding Workflow
1. **KYC** → Submit → Review → Approve/Reject
2. **License & Accreditation** → Submit → Verify
3. **MoU** → Upload → Review → Approve/Reject
4. **Rate Card** → Submit → Review → Approve/Reject
5. **Go-Live** → Approve → Hospital goes live

### Performance Tracking
- Real-time metrics
- Conversion rate calculation
- Response time monitoring
- Cancellation rate alerts (red if > 10%)
- Revenue tracking
- Patient feedback aggregation

### Administrative Controls
- **Suspend Hospital**: Requires reason, prevents new cases
- **Activate Hospital**: Restores full functionality
- **Treatment Restrictions**: Per-treatment control with reason tracking
- **SLA Penalties**: Financial penalties for SLA violations

## Security & Compliance

- All actions require justification/reason
- Document review tracking
- Approval workflow audit trail
- Penalty tracking for accountability
- Treatment restriction logging

## Navigation

Access from:
- Super Admin Dashboard quick actions
- Direct route: `/(pages)/hospitals`
- Hospital detail: `/(pages)/hospitals/[id]`

## Future Enhancements

- Bulk hospital operations
- Advanced performance analytics
- Historical performance trends
- Automated SLA penalty calculation
- Treatment restriction templates
- Document versioning
- Multi-language support for documents
- Hospital comparison tools
