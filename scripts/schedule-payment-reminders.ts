/**
 * Payment Reminder Scheduler
 * 
 * This script can be run as a cron job or scheduled task to send payment reminders.
 * 
 * Usage:
 *   npx tsx scripts/schedule-payment-reminders.ts
 * 
 * Or add to cron (runs daily at 9 AM):
 *   0 9 * * * cd /path/to/project && npx tsx scripts/schedule-payment-reminders.ts
 * 
 * Or use with node-cron in your application:
 *   const cron = require('node-cron');
 *   cron.schedule('0 9 * * *', async () => {
 *     await fetch('http://localhost:3000/api/payments/reminders', { method: 'POST' });
 *   });
 */

import https from 'https';
import http from 'http';

const BASE_URL = process.env.NEXTAUTH_URL || 'http://localhost:3000';
const CRON_SECRET = process.env.CRON_SECRET || '';

async function triggerPaymentReminders(): Promise<any> {
    const url = new URL(`${BASE_URL}/api/payments/reminders`);
    const client = url.protocol === 'https:' ? https : http;

    return new Promise((resolve, reject) => {
        const options = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(CRON_SECRET && { 'Authorization': `Bearer ${CRON_SECRET}` }),
            },
            timeout: 300000, // 5 minutes
        };

        const req = client.request(url, options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk.toString();
            });

            res.on('end', () => {
                if (res.statusCode === 200) {
                    try {
                        const result = JSON.parse(data);
                        console.log(`✅ Payment reminders sent: ${result.remindersSent || 0}`);
                        resolve(result);
                    } catch (e) {
                        console.error('Error parsing response:', e);
                        reject(e);
                    }
                } else {
                    console.error(`❌ Error: ${res.statusCode} - ${data}`);
                    reject(new Error(`HTTP ${res.statusCode}: ${data}`));
                }
            });
        });

        req.on('error', (error) => {
            console.error('Request error:', error);
            reject(error);
        });

        req.on('timeout', () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });

        req.end();
    });
}

// Run if called directly
if (require.main === module) {
    triggerPaymentReminders()
        .then(() => {
            console.log('Payment reminder job completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Payment reminder job failed:', error);
            process.exit(1);
        });
}

export { triggerPaymentReminders };
