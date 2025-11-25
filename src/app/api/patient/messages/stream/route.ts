import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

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

                // Poll for new messages every 2 seconds
                let lastMessageId: string | null = null;
                let pollCount = 0;

                const pollInterval = setInterval(async () => {
                    try {
                        const where: any = { caseId };
                        if (lastMessageId) {
                            // For SQLite, we need to compare by createdAt instead of id
                            const lastMessage = await prisma.message.findUnique({
                                where: { id: lastMessageId },
                                select: { createdAt: true },
                            });
                            if (lastMessage) {
                                where.createdAt = { gt: lastMessage.createdAt };
                            }
                        }

                        const newMessages = await prisma.message.findMany({
                            where,
                            include: {
                                sender: { select: { name: true, role: true } },
                            },
                            orderBy: { createdAt: 'asc' },
                        });

                        if (newMessages.length > 0) {
                            for (const message of newMessages) {
                                controller.enqueue(
                                    encoder.encode(
                                        `data: ${JSON.stringify({ type: 'message', message })}\n\n`
                                    )
                                );
                                lastMessageId = message.id;
                            }
                        }

                        // Send heartbeat every 15 polls (30 seconds)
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

                // Cleanup on close
                const cleanup = () => {
                    clearInterval(pollInterval);
                    try {
                        controller.close();
                    } catch (e) {
                        // Already closed
                    }
                };

                // Handle abort signal
                if (req.signal) {
                    req.signal.addEventListener('abort', cleanup);
                }

                // Also handle client disconnect
                setTimeout(() => {
                    // Keep connection alive for 5 minutes max
                }, 5 * 60 * 1000);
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

