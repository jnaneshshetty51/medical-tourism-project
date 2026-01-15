/**
 * Appointment Reminder Scheduler
 * 
 * This script should be run hourly via cron to send appointment reminders (24h and 1h before).
 * 
 * Usage:
 *   npx tsx scripts/schedule-appointment-reminders.ts
 * 
 * Or add to cron (runs every hour):
 *   0 * * * * cd /path/to/project && npx tsx scripts/schedule-appointment-reminders.ts
 * 
 * Or use with node-cron in your application:
 *   const cron = require('node-cron');
 *   cron.schedule('0 * * * *', async () => {
 *     await fetch('http://localhost:3000/api/patient/appointments/reminders', { 
 *       method: 'POST',
 *       headers: { 'X-API-Key': process.env.CRON_API_KEY }
 *     });
 *   });
 */

import https from 'https';
import http from 'http';

const BASE_URL = process.env.NEXTAUTH_URL || 'http://localhost:3000';
const CRON_API_KEY = process.env.CRON_API_KEY || '';

async function triggerAppointmentReminders(): Promise<any> {
    const url = new URL(`${BASE_URL}/api/patient/appointments/reminders`);
    const client = url.protocol === 'https:' ? https : http;

    return new Promise((resolve, reject) => {
        const options = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(CRON_API_KEY && { 'X-API-Key': CRON_API_KEY }),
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
                        console.log(`✅ Appointment reminders sent: ${result.reminders24hSent || 0} (24h), ${result.reminders1hSent || 0} (1h)`);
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
    triggerAppointmentReminders()
        .then(() => {
            console.log('Appointment reminder job completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Appointment reminder job failed:', error);
            process.exit(1);
        });
}

export { triggerAppointmentReminders };
