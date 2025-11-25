import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { caseId, message } = body;

        if (!caseId || !message) {
            return NextResponse.json({ error: 'Case ID and message are required' }, { status: 400 });
        }

        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: {
                    include: {
                        user: {
                            select: { phone: true, name: true },
                        },
                    },
                },
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Get WhatsApp number from environment or patient phone
        const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || caseRecord.patient.user?.phone;
        if (!whatsappNumber) {
            return NextResponse.json({ error: 'WhatsApp number not configured' }, { status: 400 });
        }

        // Create WhatsApp link
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;

        // Create message record with WhatsApp flag
        const messageRecord = await prisma.message.create({
            data: {
                caseId,
                senderId: session.user.id,
                content: message,
                type: 'TEXT',
                sentViaWhatsApp: true,
            },
            include: {
                sender: { select: { name: true, role: true } },
            },
        });

        return NextResponse.json({
            success: true,
            whatsappUrl,
            message: messageRecord,
        });
    } catch (error) {
        console.error('Error creating WhatsApp message:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

