import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { ensureCaseAccess, requireHospitalSession } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }
        const { hospitalId } = hospitalContext;
        const { id: caseId } = await params;

        await ensureCaseAccess(caseId, hospitalId);

        const messages = await prisma.message.findMany({
            where: { caseId },
            include: {
                sender: { select: { name: true, email: true, role: true } },
            },
            orderBy: { createdAt: 'asc' },
        });

        return NextResponse.json({ messages });
    } catch (error) {
        console.error('Error fetching hospital messages', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId, membership } = hospitalContext;
        const { id: caseId } = await params;
        const body = await request.json();
        const { content, attachments } = body;

        if (!content) {
            return NextResponse.json({ error: 'Message content required' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId }
        }) as any;

        if (caseRecord?.isCommunicationPaused) {
            return NextResponse.json({
                error: 'Communication is currently paused by administrator. No new messages can be sent.'
            }, { status: 403 });
        }

        await ensureCaseAccess(caseId, hospitalId);

        const message = await prisma.message.create({
            data: {
                caseId,
                senderId: session?.user?.id as string,
                content,
                attachments: attachments ? JSON.stringify(attachments) : null,
                type: attachments ? 'FILE' : 'TEXT',
            },
            include: {
                sender: { select: { name: true, email: true, role: true } },
            },
        });

        await logCaseHistory(
            caseId,
            'MESSAGE_SENT',
            `${membership.hospital.name} shared an update`,
            membership.hospital.name
        );

        return NextResponse.json({ message });
    } catch (error) {
        console.error('Error sending hospital message', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

