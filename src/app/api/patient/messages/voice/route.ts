import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { uploadFile } from '@/lib/storage';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await req.formData();
        const audioFile = formData.get('audio') as File;
        const caseId = formData.get('caseId') as string;
        const duration = parseInt(formData.get('duration') as string) || 0;

        if (!audioFile || !caseId) {
            return NextResponse.json(
                { error: 'Audio file and case ID are required' },
                { status: 400 }
            );
        }

        // Verify access to case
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

        // Convert file to buffer
        const arrayBuffer = await audioFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Generate filename
        const timestamp = Date.now();
        const extension = audioFile.name.split('.').pop() || 'webm';
        const fileName = `voice-${caseId}-${timestamp}.${extension}`;

        // Upload to MinIO storage
        const { url } = await uploadFile(
            'documents',
            fileName,
            buffer,
            audioFile.type || 'audio/webm',
            {
                'uploaded-by': session.user.id,
                'original-name': audioFile.name,
                'voice-message': 'true',
            }
        );

        // Create message with voice URL
        const message = await prisma.message.create({
            data: {
                caseId,
                senderId: session.user.id,
                content: 'Voice message',
                type: 'VOICE',
                voiceUrl: url,
                voiceDuration: duration,
            },
            include: {
                sender: { select: { name: true, role: true, email: true } },
            },
        });

        // Send email notification
        try {
            const recipient = caseRecord.patientId === session.user.id
                ? caseRecord.assignedTo
                : caseRecord.patient?.user;

            if (recipient?.email) {
                const { sendEmail } = await import('@/lib/email');
                await sendEmail(
                    recipient.email,
                    `New Voice Message - Case ${caseId.slice(0, 8)}`,
                    `
                        <h2>New Voice Message Received</h2>
                        <p>You have received a voice message in case ${caseId.slice(0, 8)}.</p>
                        <p><strong>From:</strong> ${message.sender.name || message.sender.email}</p>
                        <p><strong>Duration:</strong> ${duration} seconds</p>
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/messages?caseId=${caseId}">Listen to Message</a></p>
                    `
                );
            }
        } catch (emailError) {
            console.error('Error sending email notification:', emailError);
            // Don't fail the message creation if email fails
        }

        return NextResponse.json({
            success: true,
            message,
            voiceUrl: url,
        });
    } catch (error) {
        console.error('Error uploading voice message:', error);
        return NextResponse.json(
            { error: 'Failed to upload voice message' },
            { status: 500 }
        );
    }
}

