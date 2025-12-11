# Admin Database Setup Guide

## Quick Setup

To create all admin database tables, run:

```bash
# Option 1: Using the setup script (recommended)
./scripts/create-all-tables.sh

# Option 2: Manual setup
npx prisma generate
npx prisma db push
```

## Verify Tables

To verify all tables are created correctly:

```bash
npx tsx scripts/setup-admin-database.ts
```

## Create Admin Users

After tables are created, create admin users:

```bash
# Create admin and staff users
npx tsx scripts/create-admin.ts

# Create comprehensive test users
npx tsx scripts/create-test-users-comprehensive.ts
```

## Admin Tables Overview

The following tables are required for admin functionality:

### Core Tables
- ✅ `User` - User accounts and authentication
- ✅ `Account` - OAuth accounts
- ✅ `Session` - User sessions
- ✅ `VerificationToken` - Email verification tokens

### Patient & Case Management
- ✅ `Patient` - Patient profiles
- ✅ `Case` - Medical cases
- ✅ `CaseTask` - Case tasks
- ✅ `CaseNote` - Case notes
- ✅ `CaseHistory` - Case history
- ✅ `CaseHospitalAssignment` - Hospital assignments

### Hospital & Treatment
- ✅ `Hospital` - Hospital information
- ✅ `HospitalUser` - Hospital staff members
- ✅ `Treatment` - Available treatments
- ✅ `TreatmentPackage` - Treatment packages
- ✅ `Destination` - Medical destinations

### Financial
- ✅ `Quote` - Treatment quotes
- ✅ `QuoteItem` - Quote line items
- ✅ `Payment` - Payment records
- ✅ `PaymentPlan` - Payment plans

### Documents & Communication
- ✅ `Document` - Patient documents
- ✅ `DocumentRequest` - Document requests
- ✅ `Message` - Messages
- ✅ `Appointment` - Appointments

### Admin & Analytics
- ✅ `AuditLog` - Audit logs
- ✅ `Notification` - Notifications
- ✅ `Lead` - Lead management
- ✅ `WaitlistEntry` - Waitlist entries

### CMS
- ✅ `StaticPage` - Static pages
- ✅ `FAQ` - FAQ entries
- ✅ `BlogPost` - Blog posts

### Chat & Communication
- ✅ `ChatMessage` - Chat messages
- ✅ `ChatConversation` - Chat conversations
- ✅ `ChatParticipant` - Chat participants
- ✅ `QuickReply` - Quick replies

## Troubleshooting

### Tables Not Created

If tables are not created:

1. Check database connection:
   ```bash
   echo $DATABASE_URL
   ```

2. Verify Prisma schema:
   ```bash
   npx prisma format
   ```

3. Generate Prisma client:
   ```bash
   npx prisma generate
   ```

4. Push schema to database:
   ```bash
   npx prisma db push
   ```

### Connection Errors

If you get connection errors:

1. Verify PostgreSQL is running
2. Check DATABASE_URL format:
   ```
   postgresql://user:password@host:port/database?schema=public
   ```
3. Test connection:
   ```bash
   psql $DATABASE_URL
   ```

### Migration Issues

If migrations fail:

1. Reset database (⚠️ WARNING: This deletes all data):
   ```bash
   npx prisma migrate reset
   ```

2. Or use db push (for development):
   ```bash
   npx prisma db push --accept-data-loss
   ```

## Production Setup

For production, use migrations instead of db push:

```bash
# Create migration
npx prisma migrate dev --name init

# Apply migrations in production
npx prisma migrate deploy
```

## Support

If you encounter issues:

1. Check Prisma logs
2. Verify database permissions
3. Ensure all environment variables are set
4. Review error messages in the setup script output
