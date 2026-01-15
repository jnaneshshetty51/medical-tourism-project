import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// Server-Sent Events endpoint for real-time notifications
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');

        if (userId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Create a ReadableStream for SSE
        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();
                
                // Send initial connection message
                const sendEvent = (data: any) => {
                    const message = `data: ${JSON.stringify(data)}\n\n`;
                    controller.enqueue(encoder.encode(message));
                };

                sendEvent({ type: 'connected', message: 'Notification stream connected' });

                // Poll for new notifications
                let lastChecked = new Date();
                const pollInterval = setInterval(async () => {
                    try {
                        const newNotifications = await prisma.notification.findMany({
                            where: {
                                userId: session.user.id,
                                read: false,
                                createdAt: {
                                    gt: lastChecked,
                                },
                            },
                            orderBy: { createdAt: 'desc' },
                            take: 10,
                        });

                        if (newNotifications.length > 0) {
                            for (const notification of newNotifications) {
                                sendEvent({
                                    type: 'notification',
                                    notification: {
                                        id: notification.id,
                                        type: notification.type,
                                        title: notification.title,
                                        message: notification.message,
                                        link: notification.link,
                                        read: notification.read,
                                        createdAt: notification.createdAt.toISOString(),
                                    },
                                });
                            }
                            lastChecked = newNotifications[0].createdAt;
                        }

                        // Send heartbeat every 30 seconds
                        sendEvent({ type: 'heartbeat', timestamp: new Date().toISOString() });
                    } catch (error) {
                        console.error('Error in notification stream:', error);
                        sendEvent({ type: 'error', message: 'Failed to fetch notifications' });
                    }
                }, 5000); // Poll every 5 seconds

                // Cleanup on close
                req.signal.addEventListener('abort', () => {
                    clearInterval(pollInterval);
                    controller.close();
                });
            },
        });

        return new NextResponse(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            },
        });
    } catch (error) {
        console.error('Error creating notification stream:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

