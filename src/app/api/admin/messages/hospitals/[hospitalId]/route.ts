import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isAdminRole } from '@/lib/rbac';
import prisma from '@/lib/prisma';

/**
 * GET - Get conversation history between admin and a hospital
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ hospitalId: string }> }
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

        const { hospitalId } = await params;
        const { searchParams } = new URL(request.url);
        const caseId = searchParams.get('caseId');

        // Get hospital info
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: {
                id: true,
                name: true,
                city: true,
                users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!hospital) {
            return NextResponse.json(
                { error: 'Hospital not found' },
                { status: 404 }
            );
        }

        // Get hospital user IDs
        const hospitalUserIds = hospital.users.map((u) => u.id);

        // Build query for messages
        const where: any = {
            OR: [
                {
                    senderId: session!.user!.id,
                    case: {
                        hospitalAssignments: {
                            some: {
                                hospitalId: hospitalId,
                            },
                        },
                    },
                },
                {
                    senderId: { in: hospitalUserIds },
                    case: {
                        hospitalAssignments: {
                            some: {
                                hospitalId: hospitalId,
                            },
                        },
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

        return NextResponse.json({
            hospital,
            messages,
        });
    } catch (error) {
        console.error('Error fetching hospital conversation:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST - Send a message from admin to a hospital
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ hospitalId: string }> }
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

        const { hospitalId } = await params;
        const body = await request.json();
        const { content, caseId, recipientUserId, attachments, type = 'TEXT' } = body;

        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { error: 'Message content is required' },
                { status: 400 }
            );
        }

        // Get hospital
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            include: {
                users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!hospital) {
            return NextResponse.json(
                { error: 'Hospital not found' },
                { status: 404 }
            );
        }

        // Determine recipient (specific hospital user or primary contact)
        let recipientUserId_final = recipientUserId;
        if (!recipientUserId_final && hospital.users.length > 0) {
            // Use first hospital user as default
            recipientUserId_final = hospital.users[0].id;
        }

        if (!recipientUserId_final) {
            return NextResponse.json(
                { error: 'No hospital users found to send message to' },
                { status: 400 }
            );
        }

        // Determine case ID
        let targetCaseId = caseId;

        if (!targetCaseId) {
            // Find the most recent case assigned to this hospital
            const recentAssignment = await prisma.caseHospitalAssignment.findFirst({
                where: {
                    hospitalId: hospitalId,
                },
                include: {
                    case: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            if (recentAssignment) {
                targetCaseId = recentAssignment.caseId;
            } else {
                // Create a system case for direct messaging
                // Find a patient to associate with (or create a placeholder)
                const systemCase = await prisma.case.create({
                    data: {
                        patientId: recipientUserId_final, // Use hospital user as placeholder
                        status: 'NEW',
                        treatmentType: 'General Inquiry',
                        source: 'Admin Direct Message to Hospital',
                    },
                });
                targetCaseId = systemCase.id;

                // Create hospital assignment
                await prisma.caseHospitalAssignment.create({
                    data: {
                        caseId: systemCase.id,
                        hospitalId: hospitalId,
                        status: 'ASSIGNED',
                    },
                });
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

        // Send notifications to all hospital users
        for (const user of hospital.users) {
            try {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: user.id,
                    type: 'MESSAGE',
                    title: `New Message from Admin`,
                    message: content.substring(0, 200),
                    link: `/hospital/messages?caseId=${targetCaseId}`,
                    metadata: {
                        caseId: targetCaseId,
                        messageId: message.id,
                        senderName: session!.user!.name || 'Admin',
                    },
                });
            } catch (notifError) {
                console.error(`Error creating notification for ${user.id}:`, notifError);
            }
        }

        return NextResponse.json({ message }, { status: 201 });
    } catch (error) {
        console.error('Error sending message to hospital:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

