# Hospenz Super Admin Mobile App

Internal mobile application for super admin users with role-based access control.

## Roles

### 1. Super Admin (Founder / Leadership)
- Full access to all features
- Financial overrides
- Partner onboarding approvals
- Policy & rule engine control

### 2. Operations Admin
- Case lifecycle control
- Hospital & doctor coordination
- SLA enforcement

### 3. Medical Admin
- Medical compliance review
- Case eligibility approval
- Opinion quality checks

### 4. Finance Admin
- Payments management
- Settlements
- Invoices
- Commissions

### 5. Compliance & Audit Admin
- Legal documents
- Consent logs
- Incident management
- Audit trails

## Features

- Role-based navigation (tabs change based on user role)
- Secure authentication with role validation
- Permission-based feature access
- Dark theme optimized for admin use
- Real-time dashboard with role-specific metrics

## Setup

```bash
cd apps/mobile-admin-app
npm install
npm start
```

## Environment Variables

Create a `.env` file:
```
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Authentication screens
│   ├── (tabs)/          # Role-based tab navigation
│   └── (pages)/         # Detail screens
├── components/          # Reusable components
├── config/
│   └── roles.ts        # Role definitions and permissions
├── services/
│   └── api/            # API services
├── store/
│   └── authStore.ts    # Authentication state
└── theme/              # Theme configuration
```

## API Endpoints

The app expects the following admin API endpoints:
- `POST /api/admin/auth/login` - Admin login
- `GET /api/admin/auth/me` - Get current admin user
- `POST /api/admin/auth/logout` - Logout

## Security

- All admin roles are validated on login
- Role-based permissions enforced throughout the app
- Secure token storage using Expo SecureStore
- API requests include authentication tokens

## Development

This is an internal-only application. Access is restricted to authorized personnel with valid admin credentials.
