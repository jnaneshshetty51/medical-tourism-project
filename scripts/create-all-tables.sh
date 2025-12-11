#!/bin/bash

# Script to create all database tables for admin functionality
# This script ensures the database is properly set up

set -e

echo "🚀 Setting up database tables for admin functionality..."
echo ""

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Error: DATABASE_URL environment variable is not set"
    echo "   Please set it in your .env file"
    exit 1
fi

echo "✅ DATABASE_URL is set"
echo ""

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
npx prisma generate

if [ $? -eq 0 ]; then
    echo "✅ Prisma Client generated successfully"
else
    echo "❌ Failed to generate Prisma Client"
    exit 1
fi

echo ""

# Push schema to database (creates tables)
echo "🗄️  Creating database tables..."
echo "   This will create all tables defined in prisma/schema.prisma"
echo ""

npx prisma db push --accept-data-loss

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database tables created successfully!"
else
    echo ""
    echo "❌ Failed to create database tables"
    echo "   Please check your database connection and try again"
    exit 1
fi

echo ""

# Verify tables
echo "🔍 Verifying tables..."
npx tsx scripts/setup-admin-database.ts

echo ""
echo "✅ Database setup complete!"
echo ""
echo "Next steps:"
echo "1. Create admin users: npx tsx scripts/create-admin.ts"
echo "2. Create test users: npx tsx scripts/create-test-users-comprehensive.ts"
echo "3. Start your application: npm run dev"
echo ""

