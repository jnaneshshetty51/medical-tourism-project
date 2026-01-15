import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// Server-Sent Events endpoint for real-time message updates
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const caseId = searchParams.get('caseId');

        if (!caseId) {
            return NextResponse.json({ error: 'Case ID required' }, { status: 400 });
        }

        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { patientId: true, assignedToId: true },
        });

        if (!caseRecord || (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id)) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Create a readable stream for SSE
        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();

                // Send initial connection message
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`));

                // Get last message timestamp for incremental updates
                let lastMessageTime = new Date();
                let pollCount = 0;
                let isClosed = false;

                const pollInterval = setInterval(async () => {
                    if (isClosed) {
                        clearInterval(pollInterval);
                        return;
                    }

                    try {
                        // Find messages created after last check
                        const newMessages = await prisma.message.findMany({
                            where: {
                                caseId,
                                createdAt: { gt: lastMessageTime },
                            },
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        name: true,
                                        role: true,
                                        email: true,
                                    },
                                },
                                parent: {
                                    select: {
                                        id: true,
                                        content: true,
                                    },
                                },
                            },
                            orderBy: { createdAt: 'asc' },
                        });

                        if (newMessages.length > 0) {
                            // Update last message time
                            lastMessageTime = newMessages[newMessages.length - 1].createdAt;

                            for (const message of newMessages) {
                                // Format message for frontend
                                const formattedMessage = {
                                    id: message.id,
                                    content: message.content,
                                    sender: {
                                        name: message.sender.name,
                                        role: message.sender.role,
                                        email: message.sender.email,
                                    },
                                    createdAt: message.createdAt.toISOString(),
                                    isRead: message.isRead,
                                    type: message.type,
                                    attachments: message.attachments,
                                    voiceUrl: message.voiceUrl,
                                    voiceDuration: message.voiceDuration,
                                    videoCallLink: message.videoCallLink,
                                    videoCallProvider: message.videoCallProvider,
                                    parentId: message.parentId,
                                    parent: message.parent,
                                    sentViaWhatsApp: message.sentViaWhatsApp,
                                };

                                controller.enqueue(
                                    encoder.encode(
                                        `data: ${JSON.stringify({ type: 'message', message: formattedMessage })}\n\n`
                                    )
                                );
                            }
                        }

                        // Send heartbeat every 15 polls (30 seconds) to keep connection alive
                        pollCount++;
                        if (pollCount % 15 === 0) {
                            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'ping' })}\n\n`));
                        }
                    } catch (error) {
                        console.error('Error polling messages:', error);
                        controller.enqueue(
                            encoder.encode(
                                `data: ${JSON.stringify({ type: 'error', error: 'Polling failed' })}\n\n`
                            )
                        );
                    }
                }, 2000);

                // Timeout after 10 minutes - declare this first
                let timeoutId: NodeJS.Timeout | null = null;

                // Cleanup function
                const cleanup = () => {
                    isClosed = true;
                    clearInterval(pollInterval);
                    if (timeoutId) {
                        clearTimeout(timeoutId);
                    }
                    try {
                        controller.close();
                    } catch (e) {
                        // Already closed, ignore
                    }
                };

                // Handle abort signal (client disconnect)
                req.signal?.addEventListener('abort', cleanup);

                // Set the timeout
                timeoutId = setTimeout(cleanup, 10 * 60 * 1000);
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache, no-transform',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no', // Disable buffering for nginx
            },
        });
    } catch (error) {
        console.error('Error creating SSE stream:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

