#!/bin/bash

# Test Database and Storage Connections
# Run with: bash scripts/test-connections.sh

set -e

echo "🧪 Testing Database and Storage Connections..."
echo ""
echo "For comprehensive setup and verification, run:"
echo "  npx tsx scripts/setup-database-storage.ts"
echo ""

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found!"
    exit 1
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Test PostgreSQL
echo "📊 Testing PostgreSQL Connection..."
if command -v psql &> /dev/null; then
    if psql "$DATABASE_URL" -c "SELECT version();" &> /dev/null; then
        echo "✅ PostgreSQL connection successful!"
        psql "$DATABASE_URL" -c "SELECT current_database(), current_user;" 2>/dev/null || true
    else
        echo "❌ PostgreSQL connection failed!"
        echo "   Check your DATABASE_URL in .env"
    fi
else
    echo "⚠️  psql not found. Install PostgreSQL client to test."
fi

echo ""

# Test AWS S3
echo "📦 Testing AWS S3 Connection..."
if command -v aws &> /dev/null; then
    # Test S3 connection using AWS CLI
    if aws s3 ls &> /dev/null; then
        echo "✅ AWS S3 connection successful!"
        echo "   Region: ${AWS_REGION:-us-east-1}"
        echo "   Buckets:"
        aws s3 ls 2>/dev/null | awk '{print "   - " $3}' || true
    else
        echo "❌ AWS S3 connection failed!"
        echo "   Check your AWS credentials and environment variables in .env"
        echo "   Required: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION"
    fi
else
    echo "⚠️  AWS CLI not found."
    echo "   Install with: https://aws.amazon.com/cli/"
    echo "   Or use the comprehensive setup script: npx tsx scripts/setup-database-storage.ts"
fi

echo ""
echo "✅ Connection tests complete!"
echo ""

