import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isAdminRole } from '@/lib/rbac';
import prisma from '@/lib/prisma';

/**
 * GET - Get conversation history between admin and a doctor
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ doctorId: string }> }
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

        const { doctorId } = await params;
        const { searchParams } = new URL(request.url);
        const caseId = searchParams.get('caseId');

        // Get doctor info
        const doctor = await prisma.doctor.findUnique({
            where: { id: doctorId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                hospital: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        if (!doctor) {
            return NextResponse.json(
                { error: 'Doctor not found' },
                { status: 404 }
            );
        }

        // Build query for messages
        const where: any = {
            OR: [
                {
                    senderId: session!.user!.id,
                    case: {
                        caseAssignments: {
                            some: {
                                doctorId: doctorId,
                            },
                        },
                    },
                },
                {
                    senderId: doctor.user.id,
                    case: {
                        caseAssignments: {
                            some: {
                                doctorId: doctorId,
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
            doctor: {
                id: doctor.id,
                name: doctor.name,
                specialization: doctor.specialization,
                user: doctor.user,
                hospital: doctor.hospital,
            },
            messages,
        });
    } catch (error) {
        console.error('Error fetching doctor conversation:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST - Send a message from admin to a doctor
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ doctorId: string }> }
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

        const { doctorId } = await params;
        const body = await request.json();
        const { content, caseId, attachments, type = 'TEXT' } = body;

        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { error: 'Message content is required' },
                { status: 400 }
            );
        }

        // Get doctor
        const doctor = await prisma.doctor.findUnique({
            where: { id: doctorId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!doctor) {
            return NextResponse.json(
                { error: 'Doctor not found' },
                { status: 404 }
            );
        }

        // Determine case ID
        let targetCaseId = caseId;

        if (!targetCaseId) {
            // Find the most recent case assigned to this doctor
            const recentAssignment = await prisma.caseAssignment.findFirst({
                where: {
                    doctorId: doctorId,
                },
                include: {
                    case: true,
                },
                orderBy: {
                    assignedAt: 'desc',
                },
            });

            if (recentAssignment) {
                targetCaseId = recentAssignment.caseId;
            } else {
                // Create a system case for direct messaging
                const systemCase = await prisma.case.create({
                    data: {
                        patientId: doctor.user.id, // Use doctor user as placeholder
                        status: 'NEW',
                        treatmentType: 'General Inquiry',
                        source: 'Admin Direct Message to Doctor',
                    },
                });
                targetCaseId = systemCase.id;

                // Create doctor assignment
                await prisma.caseAssignment.create({
                    data: {
                        caseId: systemCase.id,
                        doctorId: doctorId,
                        role: 'CONSULTANT',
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

        // Send notification to doctor
        try {
            const { createNotification } = await import('@/lib/notificationService');
            await createNotification({
                userId: doctor.user.id,
                type: 'MESSAGE',
                title: `New Message from Admin`,
                message: content.substring(0, 200),
                link: `/doctor/cases/${targetCaseId}`,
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
        console.error('Error sending message to doctor:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

