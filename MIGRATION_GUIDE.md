# Database Migration Guide

## Required Migration

After implementing the authentication features, you need to run a database migration to add the new fields.

### Option 1: Automatic Migration (Recommended)

Run this command in your terminal:

```bash
npx prisma migrate dev --name add_auth_features
```

This will:
1. Create a new migration file
2. Apply the migration to your database
3. Regenerate Prisma Client

### Option 2: Manual Migration

If automatic migration doesn't work, you can manually create the migration:

1. Create a new migration file in `prisma/migrations/`:
   ```sql
   -- AlterTable
   ALTER TABLE "User" ADD COLUMN "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false;
   ALTER TABLE "User" ADD COLUMN "twoFactorSecret" TEXT;
   ALTER TABLE "User" ADD COLUMN "profileCompleted" BOOLEAN NOT NULL DEFAULT false;
   ```

2. Then run:
   ```bash
   npx prisma migrate deploy
   ```

### Option 3: Reset Database (Development Only)

⚠️ **Warning: This will delete all data!**

```bash
npx prisma migrate reset
```

## Verify Migration

After migration, verify the schema:

```bash
npx prisma studio
```

Check that the `User` table has:
- `twoFactorEnabled` (Boolean, default false)
- `twoFactorSecret` (String, nullable)
- `profileCompleted` (Boolean, default false)

## Regenerate Prisma Client

After migration, regenerate the Prisma Client:

```bash
npx prisma generate
```

