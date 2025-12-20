import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isAdminRole } from '@/lib/rbac';
import prisma from '@/lib/prisma';

/**
 * GET - Get conversation history between admin and a specific recipient
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ recipientId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/admin', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is admin
        if (!isAdminRole(session?.user?.role)) {
            return NextResponse.json(
                { error: 'Forbidden - Admin access required' },
                { status: 403 }
            );
        }

        const { recipientId } = await params;
        const { searchParams } = new URL(request.url);
        const caseId = searchParams.get('caseId');

        // Get recipient info
        const recipient = await prisma.user.findUnique({
            where: { id: recipientId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        if (!recipient) {
            return NextResponse.json(
                { error: 'Recipient not found' },
                { status: 404 }
            );
        }

        // Build query for messages
        const where: any = {
            OR: [
                {
                    senderId: session!.user!.id,
                    case: {
                        patientId: recipientId,
                    },
                },
                {
                    senderId: recipientId,
                    case: {
                        patientId: recipientId,
                    },
                },
            ],
        };

        if (caseId) {
            where.caseId = caseId;
        }

        const messages = await prisma.message.findMany({
            where,
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        status: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        // Mark messages as read for admin
        await prisma.message.updateMany({
            where: {
                id: { in: messages.map((m) => m.id) },
                senderId: { not: session!.user!.id },
                isRead: false,
            },
            data: { isRead: true },
        });

        return NextResponse.json({
            recipient,
            messages,
        });
    } catch (error) {
        console.error('Error fetching conversation:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST - Send a direct message from admin to a specific recipient
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ recipientId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/admin', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is admin
        if (!isAdminRole(session?.user?.role)) {
            return NextResponse.json(
                { error: 'Forbidden - Admin access required' },
                { status: 403 }
            );
        }

        const { recipientId } = await params;
        const body = await request.json();
        const { content, caseId, attachments, type = 'TEXT' } = body;

        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { error: 'Message content is required' },
                { status: 400 }
            );
        }

        // Get recipient
        const recipient = await prisma.user.findUnique({
            where: { id: recipientId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        if (!recipient) {
            return NextResponse.json(
                { error: 'Recipient not found' },
                { status: 404 }
            );
        }

        // Determine case ID
        let targetCaseId = caseId;

        if (!targetCaseId) {
            // Find the most recent case for this recipient
            const recentCase = await prisma.case.findFirst({
                where: {
                    patientId: recipientId,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            if (recentCase) {
                targetCaseId = recentCase.id;
            } else {
                // Create a system case for direct messaging
                const systemCase = await prisma.case.create({
                    data: {
                        patientId: recipientId,
                        status: 'NEW',
                        treatmentType: 'General Inquiry',
                        source: 'Admin Direct Message',
                    },
                });
                targetCaseId = systemCase.id;
            }
        }

        // Check if communication is paused
        const caseRecord = await prisma.case.findUnique({
            where: { id: targetCaseId },
            select: { isCommunicationPaused: true },
        });

        if (caseRecord?.isCommunicationPaused) {
            return NextResponse.json(
                {
                    error: 'Communication is currently paused. Please resume communication before sending messages.',
                },
                { status: 403 }
            );
        }

        // Create message
        const message = await prisma.message.create({
            data: {
                caseId: targetCaseId,
                senderId: session!.user!.id,
                content: content.trim(),
                type,
                attachments: attachments ? JSON.stringify(attachments) : null,
                isRead: false,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
            },
        });

        // Send notifications
        try {
            const { createNotification } = await import('@/lib/notificationService');
            await createNotification({
                userId: recipient.id,
                type: 'MESSAGE',
                title: `New Message from Admin`,
                message: content.substring(0, 200),
                link: `/patient/messages?caseId=${targetCaseId}`,
                metadata: {
                    caseId: targetCaseId,
                    messageId: message.id,
                    senderName: session!.user!.name || 'Admin',
                },
            });
        } catch (notifError) {
            console.error('Error creating notification:', notifError);
        }

        return NextResponse.json({ message }, { status: 201 });
    } catch (error) {
        console.error('Error sending message:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

