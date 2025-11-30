# Appointment Reminders Setup Guide

## Overview

The appointment reminder system automatically sends email and SMS reminders to patients with upcoming appointments:
- **24-Hour Reminder**: Sent 23-25 hours before the appointment
- **1-Hour Reminder**: Sent 55-65 minutes before the appointment

## API Endpoint

**POST** `/api/patient/appointments/reminders`

This endpoint:
- Finds appointments needing 24-hour reminders (23-25 hours before)
- Finds appointments needing 1-hour reminders (55-65 minutes before)
- Sends email reminders with appointment details and meeting links
- Sends SMS reminders (if Twilio configured)
- Updates reminder flags to prevent duplicate reminders
- Requires authentication or API key for cron jobs

## Setup Options

### Option 1: Cron Job (Recommended for Production)

#### Using the Shell Script

1. Make the script executable:
```bash
chmod +x scripts/schedule-appointment-reminders.sh
```

2. Add to crontab (runs every hour):
```bash
crontab -e
```

Add this line:
```
0 * * * * /path/to/your/project/scripts/schedule-appointment-reminders.sh
```

#### Using the Node.js Script

1. Add to crontab:
```bash
0 * * * * cd /path/to/your/project && node scripts/schedule-appointment-reminders.js
```

### Option 2: Node-Cron (In-Application Scheduling)

Install node-cron:
```bash
npm install node-cron
```

Add to your main server file or a scheduled tasks module:

```javascript
const cron = require('node-cron');

// Run every hour to check for appointments needing reminders
cron.schedule('0 * * * *', async () => {
    try {
        const response = await fetch(`${process.env.NEXTAUTH_URL}/api/patient/appointments/reminders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': process.env.CRON_API_KEY,
            },
        });
        const result = await response.json();
        console.log(`Appointment reminders sent: ${result.reminders24hSent || 0} (24h), ${result.reminders1hSent || 0} (1h)`);
    } catch (error) {
        console.error('Error sending appointment reminders:', error);
    }
});
```

### Option 3: External Cron Service

Use services like:
- **Vercel Cron Jobs** (if deployed on Vercel)
- **GitHub Actions** (scheduled workflows)
- **AWS EventBridge** (if on AWS)
- **Google Cloud Scheduler** (if on GCP)

#### Vercel Cron Jobs Example

Create `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/patient/appointments/reminders",
      "schedule": "0 * * * *"
    }
  ]
}
```

## Environment Variables

Required environment variables:

```env
CRON_API_KEY=your-secret-api-key-here
NEXTAUTH_URL=https://your-domain.com

# Optional: For SMS reminders
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number
```

## Manual Trigger

You can also manually trigger reminders:

```bash
curl -X POST https://your-domain.com/api/patient/appointments/reminders \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key"
```

Or via the admin panel (if you add a button for it).

## Testing

Test the reminder system:

```bash
# Test locally
curl -X POST http://localhost:3000/api/patient/appointments/reminders \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key"

# Or use the Node.js script
node scripts/schedule-appointment-reminders.js
```

## Monitoring

The API returns:
```json
{
  "success": true,
  "reminders24hSent": 3,
  "reminders1hSent": 1,
  "totalReminders": 4
}
```

Monitor logs to ensure reminders are being sent successfully.

## SMS Integration

SMS reminders are sent automatically if:
1. Twilio is configured (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER)
2. Patient has a phone number in their profile
3. SMS sending succeeds (errors are logged but don't fail the reminder)

If Twilio is not configured, SMS reminders are logged but not sent (mock mode).

## Reminder Timing

- **24-Hour Reminders**: Sent when appointment is 23-25 hours away
- **1-Hour Reminders**: Sent when appointment is 55-65 minutes away

The system checks every hour, so reminders are sent within a 2-hour window for 24h reminders and a 10-minute window for 1h reminders.

