#!/bin/bash

# Update Prisma Schema to PostgreSQL
# Run with: bash scripts/update-prisma-postgres.sh

set -e

echo "🔄 Updating Prisma schema to PostgreSQL..."

# Check if schema.prisma exists
if [ ! -f "prisma/schema.prisma" ]; then
    echo "❌ prisma/schema.prisma not found!"
    exit 1
fi

# Backup current schema
echo "💾 Creating backup..."
cp prisma/schema.prisma prisma/schema.prisma.backup

# Update datasource provider
echo "📝 Updating datasource provider..."
sed -i 's/provider = "sqlite"/provider = "postgresql"/g' prisma/schema.prisma

echo "✅ Schema updated!"

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating from .env.example..."
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "✅ .env file created. Please update DATABASE_URL!"
    else
        echo "❌ .env.example not found. Please create .env manually."
    fi
fi

echo ""
echo "📋 Next steps:"
echo "1. Update DATABASE_URL in .env file:"
echo "   DATABASE_URL=\"postgresql://user:password@localhost:5432/medical_tourism?schema=public\""
echo ""
echo "2. Generate Prisma client:"
echo "   npx prisma generate"
echo ""
echo "3. Run migrations:"
echo "   npx prisma migrate dev --name init"
echo ""
echo "4. (Optional) Seed database:"
echo "   npx prisma db seed"
echo ""

