# Payment Reminders Setup Guide

## Overview

The payment reminder system automatically sends email reminders to patients with pending payments. Reminders are sent based on payment age:
- **Standard Reminder**: 3-6 days after payment creation
- **Urgent Reminder**: 7+ days after payment creation

## API Endpoint

**POST** `/api/payments/reminders`

This endpoint:
- Finds all pending payments older than 3 days
- Sends email reminders based on payment age
- Creates in-app notifications
- Logs reminders in case history
- Prevents duplicate reminders (checks last 24 hours)

## Setup Options

### Option 1: Cron Job (Recommended for Production)

#### Using the Shell Script

1. Make the script executable:
```bash
chmod +x scripts/schedule-payment-reminders.sh
```

2. Add to crontab (runs daily at 9 AM):
```bash
crontab -e
```

Add this line:
```
0 9 * * * /path/to/your/project/scripts/schedule-payment-reminders.sh
```

#### Using the Node.js Script

1. Add to crontab:
```bash
0 9 * * * cd /path/to/your/project && node scripts/schedule-payment-reminders.js
```

### Option 2: Node-Cron (In-Application Scheduling)

Install node-cron:
```bash
npm install node-cron
```

Add to your main server file or a scheduled tasks module:

```javascript
const cron = require('node-cron');

// Run daily at 9 AM
cron.schedule('0 9 * * *', async () => {
    try {
        const response = await fetch(`${process.env.NEXTAUTH_URL}/api/payments/reminders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        const result = await response.json();
        console.log(`Payment reminders sent: ${result.remindersSent || 0}`);
    } catch (error) {
        console.error('Error sending payment reminders:', error);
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
      "path": "/api/payments/reminders",
      "schedule": "0 9 * * *"
    }
  ]
}
```

## Environment Variables

Optional environment variables for cron job authentication:

```env
CRON_SECRET=your-secret-key-here
NEXTAUTH_URL=https://your-domain.com
```

## Manual Trigger

You can also manually trigger reminders:

```bash
curl -X POST https://your-domain.com/api/payments/reminders
```

Or via the admin panel (if you add a button for it).

## Testing

Test the reminder system:

```bash
# Test locally
curl -X POST http://localhost:3000/api/payments/reminders

# Or use the Node.js script
node scripts/schedule-payment-reminders.js
```

## Monitoring

The API returns:
```json
{
  "success": true,
  "remindersSent": 5,
  "details": [
    {
      "paymentId": "...",
      "type": "standard",
      "sentAt": "2024-01-01T09:00:00Z"
    }
  ]
}
```

Monitor logs to ensure reminders are being sent successfully.

