import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: messageId } = await params;

        const message = await prisma.message.findUnique({
            where: { id: messageId },
            include: {
                sender: { select: { name: true, role: true, email: true } },
                parent: {
                    include: {
                        sender: { select: { name: true, role: true } },
                    },
                },
                replies: {
                    include: {
                        sender: { select: { name: true, role: true } },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        if (!message) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: message.caseId },
            select: { patientId: true, assignedToId: true },
        });

        if (!caseRecord || (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id)) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        return NextResponse.json({ message });
    } catch (error) {
        console.error('Error fetching message:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: messageId } = await params;
        const body = await request.json();
        const { isRead } = body;

        const message = await prisma.message.findUnique({
            where: { id: messageId },
            select: { caseId: true },
        });

        if (!message) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: message.caseId },
            select: { patientId: true, assignedToId: true },
        });

        if (!caseRecord || (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id)) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const updatedMessage = await prisma.message.update({
            where: { id: messageId },
            data: { isRead },
            include: {
                sender: { select: { name: true, role: true } },
            },
        });

        return NextResponse.json({ message: updatedMessage });
    } catch (error) {
        console.error('Error updating message:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

