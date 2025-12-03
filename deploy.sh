#!/bin/bash

# Exit on error
set -e

echo "🚀 Starting deployment..."

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo "❌ Error: .env.production file not found!"
    echo "Please copy .env.production.example to .env.production and update the values."
    exit 1
fi

# Load environment variables
export $(cat .env.production | grep -v '#' | awk '/=/ {print $1}')

echo "📦 Building and starting containers..."
docker compose up -d --build

echo "⏳ Waiting for database to be ready..."
sleep 10

echo "🔄 Running database migrations..."
docker compose exec app npx prisma migrate deploy

echo "🌱 Seeding database (optional)..."
# docker compose exec app npx prisma db seed

echo "✅ Deployment complete!"
echo "   App: http://localhost:3000"
echo "   MinIO Console: http://localhost:9001"
