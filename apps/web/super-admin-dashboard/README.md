# Hospenz Super Admin Web Dashboard

Comprehensive web dashboard for super admin users, providing full platform oversight and management capabilities.

## Features

### Dashboard Overview
- **Real-Time KPIs**: Total active cases, revenue, conversion rates, escalations
- **Visual Analytics**: Charts for cases by stage, conversion funnel, country demand, treatment revenue
- **Alert System**: Real-time alerts for SLA violations, complications, payment disputes, compliance risks
- **Hospital Rankings**: Top performing hospitals with scores and case counts
- **Financial Summary**: Receivables, payables, and net position overview

### Navigation Modules
- **Cases**: Case lifecycle management and tracking
- **Patients**: Patient management with medical data control
- **Hospitals**: Hospital profile and performance management
- **Doctors**: Doctor profile and credential management
- **Partners**: Partner onboarding and relationship management
- **Finance**: Payments, settlements, invoices, commissions
- **Reports**: Comprehensive reporting and analytics
- **Compliance**: Legal documents, consent logs, incident management
- **Content**: Content management and approval workflow
- **Communication**: Unified inbox and escalation center
- **Audit Logs**: Immutable audit trail for compliance
- **System Controls**: Feature toggles and country/treatment controls

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Installation

```bash
cd apps/web/super-admin-dashboard
npm install
```

### Development

```bash
npm run dev
```

The dashboard will be available at `http://localhost:3001`

### Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── (dashboard)/          # Dashboard layout and pages
│   │   ├── layout.tsx        # Dashboard layout with sidebar
│   │   └── page.tsx          # Main dashboard page
│   ├── layout.tsx            # Root layout
│   ├── providers.tsx         # React Query provider
│   └── globals.css           # Global styles
├── components/
│   ├── dashboard/            # Dashboard-specific components
│   │   ├── KPICard.tsx
│   │   └── AlertCard.tsx
│   └── layout/              # Layout components
│       ├── Sidebar.tsx
│       └── Header.tsx
├── lib/
│   └── api/                 # API services
│       └── dashboard.ts
└── types/                   # TypeScript types
```

## Features from Mobile App

This web dashboard mirrors all features from the mobile admin app:

1. **Patient Management**: Complete patient lifecycle with case management
2. **Case Management**: Status tracking, timeline, and action logging
3. **Hospital Management**: Profile management and performance tracking
4. **Doctor Management**: Credential verification and profile management
5. **Finance Management**: Complete financial oversight
6. **Compliance**: Legal and regulatory compliance tracking
7. **Content Management**: Approval workflows for all content
8. **Audit & Governance**: Immutable logs and system controls

## API Integration

The dashboard uses the same API endpoints as the mobile admin app:
- `/api/admin/dashboard` - Dashboard data
- `/api/admin/cases` - Case management
- `/api/admin/patients` - Patient management
- `/api/admin/hospitals` - Hospital management
- And more...

## Security

- Role-based access control
- Secure authentication
- API token management
- Audit logging for all actions

## Development Notes

- Uses Next.js App Router for routing
- Server and client components as needed
- Responsive design with Tailwind CSS
- Real-time data updates with React Query
- Mock data available for development
