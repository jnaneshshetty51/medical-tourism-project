#!/bin/bash

# Appointment Reminder Cron Job Script
# This script should be run hourly via cron to send appointment reminders

# Add to crontab (runs every hour):
# 0 * * * * /path/to/your/project/scripts/schedule-appointment-reminders.sh

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Set environment variables if needed
export NODE_ENV=production

# Change to project directory
cd "$PROJECT_DIR"

# Run the appointment reminders API endpoint
# Replace with your actual domain/URL
BASE_URL="${NEXTAUTH_URL:-http://localhost:3000}"

# Use curl to trigger the appointment reminders endpoint
curl -X POST "${BASE_URL}/api/patient/appointments/reminders" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ${CRON_API_KEY:-your-cron-api-key}" \
  --max-time 300 \
  --retry 3

echo "Appointment reminders triggered at $(date)"

