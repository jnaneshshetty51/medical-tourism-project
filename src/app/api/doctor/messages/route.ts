import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/messages
 * Get all conversations for the doctor
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Get all cases assigned to this doctor
        const assignments = await prisma.caseAssignment.findMany({
            where: { doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        },
                        assignedTo: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        },
                        messages: {
                            orderBy: { createdAt: 'desc' },
                            take: 1, // Get last message
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        name: true,
                                        role: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        // Build conversations list
        const conversations = await Promise.all(
            assignments.map(async (assignment) => {
                const caseData = assignment.case;

                // Get unread count
                const unreadCount = await prisma.message.count({
                    where: {
                        caseId: caseData.id,
                        senderId: { not: session.user.id },
                        isRead: false,
                    },
                });

                // Determine participant (patient or admin)
                const participant =
                    caseData.assignedTo?.id !== session.user.id
                        ? caseData.assignedTo
                        : caseData.patient;

                const lastMessage = caseData.messages[0] || null;

                return {
                    id: `conv-${caseData.id}`,
                    caseId: caseData.id,
                    participantId: participant?.id || '',
                    participantName: participant?.name || 'Unknown',
                    participantRole: participant?.role || 'PATIENT',
                    lastMessage: lastMessage
                        ? {
                            id: lastMessage.id,
                            content: lastMessage.content,
                            type: lastMessage.type,
                            createdAt: lastMessage.createdAt,
                            sender: lastMessage.sender,
                        }
                        : undefined,
                    unreadCount,
                    case: {
                        id: caseData.id,
                        treatmentType: caseData.treatmentType,
                        referenceNumber: caseData.referenceNumber,
                    },
                    updatedAt: lastMessage?.createdAt || caseData.updatedAt,
                };
            })
        );

        // Sort by last message time (most recent first)
        conversations.sort((a, b) => {
            const timeA = new Date(a.updatedAt).getTime();
            const timeB = new Date(b.updatedAt).getTime();
            return timeB - timeA;
        });

        return NextResponse.json({ conversations });
    } catch (error) {
        console.error('Error fetching doctor conversations:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/doctor/messages
 * Send a message
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { caseId, content, attachments, parentId, type = 'TEXT' } = body;

        if (!caseId) {
            return NextResponse.json({ error: 'Case ID is required' }, { status: 400 });
        }

        if (!content || content.trim().length === 0) {
            return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
        }

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true, name: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Verify doctor is assigned to this case
        const assignment = await prisma.caseAssignment.findFirst({
            where: { caseId, doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: { id: true, name: true, email: true },
                        },
                        assignedTo: {
                            select: { id: true, name: true, email: true },
                        },
                    },
                },
            },
        });

        if (!assignment) {
            return NextResponse.json(
                { error: 'Access denied or assignment not found' },
                { status: 403 }
            );
        }

        // Check if communication is paused
        if (assignment.case.isCommunicationPaused) {
            return NextResponse.json(
                {
                    error: 'Communication is currently paused by administrator. No new messages can be sent.',
                },
                { status: 403 }
            );
        }

        // Create message
        const message = await prisma.message.create({
            data: {
                caseId,
                senderId: session.user.id,
                content: content.trim(),
                parentId,
                attachments: attachments ? JSON.stringify(attachments) : null,
                type,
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
                    select: {
                        id: true,
                        treatmentType: true,
                        referenceNumber: true,
                        status: true,
                    },
                },
            },
        });

        // Send notifications
        try {
            const recipient =
                assignment.case.assignedTo?.id !== session.user.id
                    ? assignment.case.assignedTo
                    : assignment.case.patient;

            if (recipient?.id) {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: recipient.id,
                    type: 'MESSAGE',
                    title: `New Message from Dr. ${doctor.name || 'Doctor'}`,
                    message: content.substring(0, 200) + (content.length > 200 ? '...' : ''),
                    link: `/doctor/messages?caseId=${caseId}`,
                    metadata: {
                        caseId,
                        messageId: message.id,
                        senderName: doctor.name,
                    },
                });
            }
        } catch (notifError) {
            console.error('Error sending notification:', notifError);
            // Don't fail message creation if notification fails
        }

        return NextResponse.json({ message });
    } catch (error) {
        console.error('Error sending doctor message:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
