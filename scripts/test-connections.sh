#!/bin/bash

# Test PostgreSQL and MinIO Connections
# Run with: bash scripts/test-connections.sh

set -e

echo "🧪 Testing Database and Storage Connections..."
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

# Test MinIO
echo "📦 Testing MinIO Connection..."
if command -v mc &> /dev/null; then
    # Configure MinIO client
    mc alias set test-minio \
        "${MINIO_USE_SSL:-false}" \
        "${MINIO_ENDPOINT:-localhost}" \
        "${MINIO_PORT:-9000}" \
        "${MINIO_ACCESS_KEY:-minioadmin}" \
        "${MINIO_SECRET_KEY:-minioadmin}" 2>/dev/null || true
    
    if mc ls test-minio &> /dev/null; then
        echo "✅ MinIO connection successful!"
        echo "   Buckets:"
        mc ls test-minio 2>/dev/null | awk '{print "   - " $5}' || true
    else
        echo "❌ MinIO connection failed!"
        echo "   Check your MinIO environment variables in .env"
        echo "   Endpoint: ${MINIO_ENDPOINT:-localhost}:${MINIO_PORT:-9000}"
    fi
else
    echo "⚠️  MinIO client (mc) not found."
    echo "   Install with: wget https://dl.min.io/client/mc/release/linux-amd64/mc && chmod +x mc && sudo mv mc /usr/local/bin/"
fi

echo ""
echo "✅ Connection tests complete!"
echo ""

