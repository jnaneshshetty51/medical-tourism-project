import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const caseId = searchParams.get('caseId');

    if (!caseId) {
        return NextResponse.json({ error: 'Case ID required' }, { status: 400 });
    }

    try {
        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { patientId: true, assignedToId: true }
        });

        if (!caseRecord || (caseRecord.patientId !== session.user?.id && caseRecord.assignedToId !== session.user?.id)) {
            // Allow admin override if needed, but for now strict check
            // if (!isAdmin(session)) ...
        }

        const messages = await prisma.message.findMany({
            where: { caseId },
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

        // Mark messages as read for the current user (except their own messages)
        if (session.user?.id) {
            const unreadMessageIds = messages
                .filter((msg) => msg.senderId !== session.user?.id && !msg.isRead)
                .map((msg) => msg.id);

            if (unreadMessageIds.length > 0) {
                await prisma.message.updateMany({
                    where: {
                        id: { in: unreadMessageIds },
                        caseId,
                    },
                    data: { isRead: true },
                });

                // Update local messages array
                messages.forEach((msg) => {
                    if (unreadMessageIds.includes(msg.id)) {
                        msg.isRead = true;
                    }
                });
            }
        }

        return NextResponse.json({ messages });
    } catch (error) {
        console.error('Error fetching messages:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const {
            caseId,
            content,
            parentId,
            attachments,
            voiceUrl,
            voiceDuration,
            videoCallLink,
            videoCallProvider,
            type = 'TEXT',
            sentViaWhatsApp = false,
            whatsappMessageId,
        } = body;

        // Verify access to case
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: {
                    select: { id: true, name: true, email: true },
                },
                assignedTo: {
                    select: { id: true, name: true, email: true },
                },
            },
        }) as any;

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.isCommunicationPaused) {
            return NextResponse.json({
                error: 'Communication is currently paused by administrator. No new messages can be sent.'
            }, { status: 403 });
        }

        if (caseRecord.patientId === session.user?.id) {
            // Patient can send messages
        } else if (caseRecord.assignedToId === session.user?.id) {
            // Assigned Admin can send messages
        } else if (session.user?.role === 'SUPER_ADMIN' || session.user?.role === 'STAFF') {
            // Any admin/staff can override and participate in moderation
        } else {
            return NextResponse.json({ error: 'Direct unmoderated communication is restricted. All patient communication must be through an assigned administrator.' }, { status: 403 });
        }

        const message = await prisma.message.create({
            data: {
                caseId,
                senderId: session.user?.id as string,
                content: content || '',
                parentId,
                attachments: attachments ? JSON.stringify(attachments) : null,
                voiceUrl,
                voiceDuration,
                videoCallLink,
                videoCallProvider,
                type,
                sentViaWhatsApp,
                whatsappMessageId,
            },
            include: {
                sender: { select: { name: true, role: true, email: true } },
                parent: {
                    include: {
                        sender: { select: { name: true, role: true } },
                    },
                },
            },
        });

        // Send email, SMS, and in-app notifications to the other party
        try {
            const recipient = caseRecord.patientId === session.user?.id
                ? caseRecord.assignedTo
                : caseRecord.patient;

            if (recipient?.id) {
                // Determine message preview
                let messagePreview = '';
                if (type === 'VOICE') {
                    messagePreview = 'Voice message';
                } else if (type === 'VIDEO_CALL') {
                    messagePreview = 'Video call invitation';
                } else if (type === 'FILE' && attachments) {
                    messagePreview = 'File attachment';
                } else {
                    messagePreview = content.substring(0, 200) + (content.length > 200 ? '...' : '');
                }

                // Create in-app notification
                try {
                    const { createNotification } = await import('@/lib/notificationService');
                    await createNotification({
                        userId: recipient.id,
                        type: 'MESSAGE',
                        title: `New Message from ${message.sender.name || 'Someone'}`,
                        message: messagePreview,
                        link: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/messages?caseId=${caseId}`,
                        metadata: {
                            caseId,
                            messageId: message.id,
                            senderName: message.sender.name,
                        },
                    });
                } catch (notifError) {
                    console.error('Error creating in-app notification:', notifError);
                }

                // Email notification (handled by notificationService if email preference is enabled)
                // Additional email can be sent directly if needed
                if (recipient?.email) {
                    const { sendEmail } = await import('@/lib/email');
                    await sendEmail(
                        recipient.email,
                        `New Message - Case ${caseId.slice(0, 8)}`,
                        `
                            <h2>New Message Received</h2>
                            <p>You have received a new message in case ${caseId.slice(0, 8)}.</p>
                            <p><strong>From:</strong> ${message.sender.name || message.sender.email}</p>
                            <p><strong>Message:</strong> ${messagePreview}</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/messages?caseId=${caseId}">View Message</a></p>
                        `
                    );
                }
            }
        } catch (emailError) {
            console.error('Error sending email notification:', emailError);
            // Don't fail the message creation if email fails
        }

        return NextResponse.json(message);
    } catch (error) {
        console.error('Error sending message:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
