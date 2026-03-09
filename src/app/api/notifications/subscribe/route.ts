import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { VAPID_PUBLIC_KEY } from '@/lib/webPush';

/**
 * GET /api/notifications/subscribe
 * Returns the VAPID public key for client-side push subscription
 */
export async function GET() {
    return NextResponse.json({ publicKey: VAPID_PUBLIC_KEY });
}

/**
 * POST /api/notifications/subscribe
 * Register a push subscription for the current user
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { endpoint, keys, userAgent } = await request.json();

        if (!endpoint || !keys?.p256dh || !keys?.auth) {
            return NextResponse.json({ error: 'Invalid subscription object' }, { status: 400 });
        }

        // Upsert — prevent duplicate subscriptions
        const sub = await prisma.pushSubscription.upsert({
            where: { endpoint },
            update: {
                p256dh: keys.p256dh,
                auth: keys.auth,
                userId: session.user.id,
            },
            create: {
                userId: session.user.id,
                endpoint,
                p256dh: keys.p256dh,
                auth: keys.auth,
                userAgent: userAgent || null,
            },
        });

        return NextResponse.json({ success: true, id: sub.id });
    } catch (error) {
        console.error('Error saving push subscription:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * DELETE /api/notifications/subscribe
 * Unregister a push subscription
 */
export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { endpoint } = await request.json();

        if (!endpoint) {
            return NextResponse.json({ error: 'endpoint is required' }, { status: 400 });
        }

        await prisma.pushSubscription.deleteMany({
            where: { endpoint, userId: session.user.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error removing push subscription:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
