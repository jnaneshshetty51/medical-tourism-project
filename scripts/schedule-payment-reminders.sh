#!/bin/bash

# Payment Reminder Cron Job Script
# This script should be run daily via cron to send payment reminders

# Add to crontab (runs daily at 9 AM):
# 0 9 * * * /path/to/your/project/scripts/schedule-payment-reminders.sh

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Set environment variables if needed
export NODE_ENV=production

# Change to project directory
cd "$PROJECT_DIR"

# Run the payment reminders API endpoint
# Replace with your actual domain/URL
BASE_URL="${NEXTAUTH_URL:-http://localhost:3000}"

# Use curl to trigger the payment reminders endpoint
curl -X POST "${BASE_URL}/api/payments/reminders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${CRON_SECRET:-your-cron-secret}" \
  --max-time 300 \
  --retry 3

echo "Payment reminders triggered at $(date)"

