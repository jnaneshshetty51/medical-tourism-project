import axios from 'axios';
import { prisma } from '@medical-tourism-project/shared-utilities';
import crypto from 'crypto';

export const triggerWebhook = async (event: string, payload: any) => {
    try {
        // Find all active endpoints subscribed to this event
        const endpoints = await prisma.webhookEndpoint.findMany({
            where: { isActive: true }
        });

        const matchingEndpoints = endpoints.filter(ep => {
            try {
                const events = JSON.parse(ep.events);
                return events.includes(event) || events.includes('*');
            } catch {
                return false;
            }
        });

        for (const endpoint of matchingEndpoints) {
            try {
                const signature = endpoint.secret
                    ? crypto.createHmac('sha256', endpoint.secret).update(JSON.stringify(payload)).digest('hex')
                    : undefined;

                await axios.post(endpoint.url, {
                    event,
                    timestamp: new Date().toISOString(),
                    data: payload
                }, {
                    headers: {
                        'X-Webhook-Signature': signature,
                        'Content-Type': 'application/json'
                    },
                    timeout: 5000
                });

                console.log(`Webhook sent to ${endpoint.url} for event ${event}`);
            } catch (error) {
                console.error(`Failed to send webhook to ${endpoint.url}:`, error);
            }
        }
    } catch (error) {
        console.error('Error triggering webhooks:', error);
    }
};
