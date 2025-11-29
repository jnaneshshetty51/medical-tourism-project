import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const caseId = searchParams.get('caseId');

        if (!caseId) {
            return NextResponse.json({ error: 'caseId is required' }, { status: 400 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        // Get messages for this case
        const messages = await prisma.message.findMany({
            where: { caseId },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });

        // Mark messages as read for this hospital user
        await prisma.message.updateMany({
            where: {
                caseId,
                senderId: { not: session.user.id },
                isRead: false,
            },
            data: { isRead: true },
        });

        return NextResponse.json({ messages });
    } catch (error) {
        console.error('Error fetching hospital messages:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const body = await req.json();
        const { caseId, content, type = 'TEXT', attachments } = body;

        if (!caseId || !content) {
            return NextResponse.json({ error: 'caseId and content are required' }, { status: 400 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
                    include: {
                        case: {
                            include: {
                                patient: {
                                    select: {
                                        user: {
                                            select: {
                                                id: true,
                                                name: true,
                                                email: true,
                                            },
                                        },
                                    },
                                },
                                assignedTo: {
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

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        // Create message
        const message = await prisma.message.create({
            data: {
                caseId,
                senderId: session.user.id,
                content,
                type,
                attachments: attachments ? JSON.stringify(attachments) : null,
                isRead: false,
            },
            include: {
                sender: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        // Send notifications
        try {
            const { createNotification } = await import('@/lib/notificationService');
            
            // Notify patient
            if (assignment.case.patient?.user?.id) {
                await createNotification({
                    userId: assignment.case.patient.user.id,
                    type: 'MESSAGE',
                    title: `New Message from ${hospitalUser.hospital.name}`,
                    message: content.substring(0, 200),
                    link: `/patient/messages?caseId=${caseId}`,
                    metadata: {
                        caseId,
                        messageId: message.id,
                        senderName: hospitalUser.hospital.name,
                    },
                });
            }

            // Notify assigned admin/staff
            if (assignment.case.assignedTo?.id && assignment.case.assignedTo.id !== session.user.id) {
                await createNotification({
                    userId: assignment.case.assignedTo.id,
                    type: 'MESSAGE',
                    title: `New Message from ${hospitalUser.hospital.name}`,
                    message: content.substring(0, 200),
                    link: `/admin/cases/${caseId}`,
                    metadata: {
                        caseId,
                        messageId: message.id,
                        senderName: hospitalUser.hospital.name,
                    },
                });
            }
        } catch (notifError) {
            console.error('Error sending notifications:', notifError);
        }

        return NextResponse.json({ message }, { status: 201 });
    } catch (error) {
        console.error('Error creating hospital message:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

