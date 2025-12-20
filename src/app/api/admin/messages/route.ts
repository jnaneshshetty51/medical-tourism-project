import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isAdminRole } from '@/lib/rbac';
import prisma from '@/lib/prisma';

/**
 * GET - List all conversations for admin
 * Supports filtering by recipient type (PATIENT, HOSPITAL, DOCTOR)
 */
export async function GET(request: Request) {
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

        const { searchParams } = new URL(request.url);
        const recipientType = searchParams.get('recipientType'); // PATIENT, HOSPITAL, DOCTOR
        const recipientId = searchParams.get('recipientId');
        const caseId = searchParams.get('caseId');

        // Build query for messages
        const where: any = {
            OR: [
                { senderId: session!.user!.id }, // Messages sent by admin
                { caseId: { not: null } }, // Messages in cases (admin can see all case messages)
            ],
        };

        // If filtering by recipient type
        if (recipientType) {
            if (recipientType === 'PATIENT') {
                where.case = {
                    patient: {
                        role: 'PATIENT',
                    },
                };
            } else if (recipientType === 'HOSPITAL') {
                // Messages from hospital users
                where.sender = {
                    role: 'HOSPITAL',
                };
            } else if (recipientType === 'DOCTOR') {
                // Messages from doctors
                where.sender = {
                    role: 'DOCTOR',
                };
            }
        }

        // If filtering by specific recipient
        if (recipientId) {
            where.OR = [
                { senderId: recipientId },
                { caseId: { not: null } }, // Include case messages where recipient is involved
            ];
        }

        // If filtering by case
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
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 100, // Limit to recent messages
        });

        // Group messages by conversation (case or direct recipient)
        const conversations: Record<string, any> = {};

        for (const message of messages) {
            let conversationKey: string;
            let recipient: any;

            if (message.caseId) {
                // Case-based conversation
                conversationKey = `case-${message.caseId}`;
                recipient = message.case?.patient;
            } else {
                // Direct conversation
                conversationKey = `direct-${message.senderId}`;
                recipient = message.sender;
            }

            if (!conversations[conversationKey]) {
                conversations[conversationKey] = {
                    id: conversationKey,
                    type: message.caseId ? 'CASE' : 'DIRECT',
                    caseId: message.caseId,
                    recipient: recipient,
                    messages: [],
                    lastMessageAt: message.createdAt,
                };
            }

            conversations[conversationKey].messages.push(message);
            if (message.createdAt > conversations[conversationKey].lastMessageAt) {
                conversations[conversationKey].lastMessageAt = message.createdAt;
            }
        }

        // Convert to array and sort by last message
        const conversationsList = Object.values(conversations).sort(
            (a: any, b: any) =>
                new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
        );

        return NextResponse.json({ conversations: conversationsList });
    } catch (error) {
        console.error('Error fetching admin messages:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST - Send a message from admin to a user, hospital, or doctor
 */
export async function POST(request: Request) {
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

        const body = await request.json();
        const {
            recipientId, // User ID (patient, hospital user, or doctor)
            recipientType, // PATIENT, HOSPITAL, DOCTOR
            caseId, // Optional: if messaging about a specific case
            content,
            attachments,
            type = 'TEXT',
        } = body;

        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { error: 'Message content is required' },
                { status: 400 }
            );
        }

        // Validate recipient
        if (!recipientId && !caseId) {
            return NextResponse.json(
                { error: 'Either recipientId or caseId is required' },
                { status: 400 }
            );
        }

        let targetCaseId = caseId;
        let recipient: any = null;

        // If caseId is provided, use it
        if (caseId) {
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                include: {
                    patient: true,
                },
            });

            if (!caseRecord) {
                return NextResponse.json(
                    { error: 'Case not found' },
                    { status: 404 }
                );
            }

            targetCaseId = caseId;
            recipient = caseRecord.patient;
        } else if (recipientId) {
            // Direct message - find recipient
            recipient = await prisma.user.findUnique({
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

            // Validate recipient type if specified
            if (recipientType && recipient.role !== recipientType) {
                return NextResponse.json(
                    { error: `Recipient is not a ${recipientType}` },
                    { status: 400 }
                );
            }

            // For direct messages, create or find a case to attach the message to
            // This ensures messages are tracked properly
            // Alternatively, we could create a "direct message" case
            // For now, we'll require caseId for direct messages or create a system case
            if (!targetCaseId) {
                // Find the most recent case for this recipient, or create a system case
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
        }

        // Check if communication is paused
        if (targetCaseId) {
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
        }

        // Create message
        const message = await prisma.message.create({
            data: {
                caseId: targetCaseId!,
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
                case: {
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        // Send notifications to recipient
        if (recipient?.id) {
            try {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: recipient.id,
                    type: 'MESSAGE',
                    title: `New Message from Admin`,
                    message: content.substring(0, 200),
                    link: targetCaseId
                        ? `/patient/messages?caseId=${targetCaseId}`
                        : `/patient/messages`,
                    metadata: {
                        caseId: targetCaseId,
                        messageId: message.id,
                        senderName: session!.user!.name || 'Admin',
                    },
                });
            } catch (notifError) {
                console.error('Error creating notification:', notifError);
            }

            // Send email notification
            if (recipient.email) {
                try {
                    const { sendEmail } = await import('@/lib/email');
                    await sendEmail(
                        recipient.email,
                        `New Message from AstraVeda Admin`,
                        `
                            <h2>New Message from Admin</h2>
                            <p>You have received a new message from ${session!.user!.name || 'AstraVeda Admin'}.</p>
                            <p><strong>Message:</strong> ${content.substring(0, 500)}</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/messages${targetCaseId ? `?caseId=${targetCaseId}` : ''}">View Message</a></p>
                        `
                    );
                } catch (emailError) {
                    console.error('Error sending email notification:', emailError);
                }
            }
        }

        return NextResponse.json({ message }, { status: 201 });
    } catch (error) {
        console.error('Error sending admin message:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

