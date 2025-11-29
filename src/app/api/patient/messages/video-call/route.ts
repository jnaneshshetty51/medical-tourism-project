import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { google } from 'googleapis';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { caseId, provider = 'GOOGLE_MEET', title, description, startTime, duration } = body;

        if (!caseId) {
            return NextResponse.json({ error: 'Case ID is required' }, { status: 400 });
        }

        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: {
                    include: {
                        user: {
                            select: { name: true, email: true },
                        },
                    },
                },
                assignedTo: {
                    select: { name: true, email: true },
                },
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        let videoCallLink = '';
        let meetingId = '';

        // Generate video call link based on provider
        if (provider === 'GOOGLE_MEET') {
            // For Google Meet, we can generate a meeting link
            // In production, you'd use Google Calendar API to create an actual meeting
            meetingId = Math.random().toString(36).substring(2, 15);
            videoCallLink = `https://meet.google.com/${meetingId}`;
        } else if (provider === 'ZOOM') {
            // For Zoom, you'd use Zoom API to create a meeting
            // This is a placeholder
            meetingId = Math.random().toString(36).substring(2, 15);
            videoCallLink = `https://zoom.us/j/${meetingId}`;
        } else {
            // Generic link
            videoCallLink = `https://meet.jit.si/${caseId}-${Date.now()}`;
        }

        // Create message with video call link
        const message = await prisma.message.create({
            data: {
                caseId,
                senderId: session.user.id,
                content: title || `Video consultation scheduled for ${new Date(startTime || Date.now()).toLocaleString()}`,
                type: 'VIDEO_CALL',
                videoCallLink,
                videoCallProvider: provider,
            },
            include: {
                sender: { select: { name: true, role: true, email: true } },
            },
        });

        // Send email and push notifications with video call link
        try {
            const recipient = caseRecord.patientId === session.user.id
                ? caseRecord.assignedTo
                : caseRecord.patient?.user;

            if (recipient?.email) {
                const { sendEmail } = await import('@/lib/email');
                await sendEmail(
                    recipient.email,
                    `Video Consultation Scheduled - Case ${caseId.slice(0, 8)}`,
                    `
                        <h2>Video Consultation Scheduled</h2>
                        <p>A video consultation has been scheduled for case ${caseId.slice(0, 8)}.</p>
                        <p><strong>From:</strong> ${message.sender.name || message.sender.email}</p>
                        <p><strong>Provider:</strong> ${provider}</p>
                        <p><strong>Meeting Link:</strong> <a href="${videoCallLink}">${videoCallLink}</a></p>
                        ${startTime ? `<p><strong>Start Time:</strong> ${new Date(startTime).toLocaleString()}</p>` : ''}
                        ${duration ? `<p><strong>Duration:</strong> ${duration} minutes</p>` : ''}
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/messages?caseId=${caseId}">View in Messages</a></p>
                        <p><a href="${videoCallLink}" style="display: inline-block; margin-top: 10px; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px;">Join Video Call</a></p>
                    `
                );

                // Send push notification
                try {
                    const { sendPushNotification } = await import('../notifications/push/route');
                    await sendPushNotification(
                        recipient.id || '',
                        `Video Call: ${provider}`,
                        `Join video consultation for case ${caseId.slice(0, 8)}`,
                        {
                            caseId,
                            messageId: message.id,
                            type: 'video_call',
                            videoCallLink,
                        }
                    );
                } catch (pushError) {
                    console.error('Error sending push notification:', pushError);
                }
            }
        } catch (emailError) {
            console.error('Error sending email notification:', emailError);
        }

        return NextResponse.json({
            success: true,
            message,
            videoCallLink,
            meetingId,
        });
    } catch (error) {
        console.error('Error creating video call:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

