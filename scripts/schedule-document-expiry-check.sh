#!/bin/bash

# Document Expiry Check Cron Job Script
# This script should be run daily via cron to check for expiring documents

# Add to crontab (runs daily at 9 AM):
# 0 9 * * * /path/to/your/project/scripts/schedule-document-expiry-check.sh

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Set environment variables if needed
export NODE_ENV=production

# Change to project directory
cd "$PROJECT_DIR"

# Run the document expiry check API endpoint
# Replace with your actual domain/URL
BASE_URL="${NEXTAUTH_URL:-http://localhost:3000}"

# Use curl to trigger the document expiry check endpoint
curl -X POST "${BASE_URL}/api/documents/expiry-check" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ${CRON_API_KEY:-your-cron-api-key}" \
  --max-time 300 \
  --retry 3

echo "Document expiry check triggered at $(date)"

