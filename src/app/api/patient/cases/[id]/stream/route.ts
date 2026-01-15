import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const caseRecord = await prisma.case.findUnique({
            where: { id },
            select: {
                patientId: true,
                assignedToId: true,
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const stream = new ReadableStream({
            start(controller) {
                const encoder = new TextEncoder();
                let lastSnapshotSignature = '';

                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`));

                const interval = setInterval(async () => {
                    try {
                        const snapshot = await prisma.case.findUnique({
                            where: { id },
                            select: {
                                updatedAt: true,
                                status: true,
                                quotes: {
                                    select: {
                                        id: true,
                                        status: true,
                                        updatedAt: true,
                                    },
                                    orderBy: { updatedAt: 'desc' },
                                },
                                payments: {
                                    select: {
                                        id: true,
                                        status: true,
                                        updatedAt: true,
                                    },
                                    orderBy: { updatedAt: 'desc' },
                                    take: 5,
                                },
                            },
                        });

                        if (!snapshot) {
                            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'not_found' })}\n\n`));
                            return;
                        }

                        const signature = JSON.stringify({
                            updatedAt: snapshot.updatedAt,
                            status: snapshot.status,
                            quotes: snapshot.quotes.map((q) => ({ id: q.id, status: q.status, updatedAt: q.updatedAt })),
                            payments: snapshot.payments.map((p) => ({ id: p.id, status: p.status, updatedAt: p.updatedAt })),
                        });

                        if (signature !== lastSnapshotSignature) {
                            lastSnapshotSignature = signature;
                            controller.enqueue(
                                encoder.encode(
                                    `data: ${JSON.stringify({
                                        type: 'case_update',
                                        status: snapshot.status,
                                        updatedAt: snapshot.updatedAt,
                                    })}\n\n`
                                )
                            );
                        }
                    } catch (error) {
                        console.error('Case stream error:', error);
                        controller.enqueue(
                            encoder.encode(
                                `data: ${JSON.stringify({ type: 'error', message: 'Failed to poll case updates' })}\n\n`
                            )
                        );
                    }
                }, 7000);

                const closeStream = () => {
                    clearInterval(interval);
                    try {
                        controller.close();
                    } catch {
                        // already closed
                    }
                };

                request.signal.addEventListener('abort', closeStream);
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache, no-transform',
                Connection: 'keep-alive',
                'X-Accel-Buffering': 'no',
            },
        });
    } catch (error) {
        console.error('Error creating case stream:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

