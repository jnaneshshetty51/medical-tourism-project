/**
 * Web Push Notifications using VAPID
 * 
 * Setup:
 * 1. Generate VAPID keys: npx web-push generate-vapid-keys
 * 2. Set NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in .env
 */

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_SUBJECT = `mailto:${process.env.RESEND_FROM_EMAIL || 'support@astraveda.com'}`;

let webPushClient: any = null;

async function getWebPush() {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
        return null;
    }
    if (!webPushClient) {
        const webpush = await import('web-push');
        webpush.default.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
        webPushClient = webpush.default;
    }
    return webPushClient;
}

export interface PushPayload {
    title: string;
    body: string;
    icon?: string;
    badge?: string;
    url?: string;
    tag?: string;
}

/**
 * Send a push notification to a subscription endpoint
 */
export async function sendPushNotification(
    subscription: { endpoint: string; p256dh: string; auth: string },
    payload: PushPayload
): Promise<boolean> {
    const webpush = await getWebPush();
    if (!webpush) {
        console.log('[Push] VAPID not configured, skipping push notification');
        return false;
    }

    try {
        await webpush.sendNotification(
            {
                endpoint: subscription.endpoint,
                keys: { p256dh: subscription.p256dh, auth: subscription.auth },
            },
            JSON.stringify({
                title: payload.title,
                body: payload.body,
                icon: payload.icon || '/images/logo.png',
                badge: payload.badge || '/images/logo.png',
                data: { url: payload.url || '/' },
                tag: payload.tag,
            })
        );
        return true;
    } catch (error: any) {
        if (error.statusCode === 410 || error.statusCode === 404) {
            // Subscription expired or invalid — caller should remove it from DB
            throw new Error('SUBSCRIPTION_EXPIRED');
        }
        console.error('[Push] Error sending notification:', error.message);
        return false;
    }
}

export { VAPID_PUBLIC_KEY };
