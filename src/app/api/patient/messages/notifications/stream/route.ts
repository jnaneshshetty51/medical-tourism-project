import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = session.user.id;

        const stream = new ReadableStream({
            start(controller) {
                const encoder = new TextEncoder();
                let lastTimestamp = new Date();

                const sendEvent = (payload: unknown) => {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
                };

                sendEvent({ type: 'connected' });

                const interval = setInterval(async () => {
                    try {
                        const newMessages = await prisma.message.findMany({
                            where: {
                                case: { patientId: userId },
                                senderId: { not: userId },
                                createdAt: { gt: lastTimestamp },
                            },
                            include: {
                                case: {
                                    select: {
                                        id: true,
                                        treatmentType: true,
                                        destinationCity: true,
                                    },
                                },
                                sender: {
                                    select: {
                                        name: true,
                                        role: true,
                                    },
                                },
                            },
                            orderBy: { createdAt: 'asc' },
                        });

                        if (newMessages.length > 0) {
                            lastTimestamp = newMessages[newMessages.length - 1].createdAt;
                            for (const message of newMessages) {
                                sendEvent({
                                    type: 'message',
                                    message: {
                                        id: message.id,
                                        caseId: message.caseId,
                                        senderName: message.sender?.name || 'Care Team',
                                        senderRole: message.sender?.role,
                                        content: message.content,
                                        createdAt: message.createdAt,
                                        caseLabel: `${message.case.treatmentType || 'Treatment'} • ${message.case.destinationCity || 'Destination'}`,
                                    },
                                });
                            }
                        } else {
                            sendEvent({ type: 'heartbeat', at: new Date().toISOString() });
                        }
                    } catch (error) {
                        console.error('Notification stream error:', error);
                        sendEvent({ type: 'error', message: 'Failed to fetch notifications' });
                    }
                }, 5000);

                const cleanup = () => {
                    clearInterval(interval);
                    controller.close();
                };

                if (request.signal) {
                    request.signal.addEventListener('abort', cleanup);
                }
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache, no-transform',
                Connection: 'keep-alive',
            },
        });
    } catch (error) {
        console.error('Unable to open notification stream:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

