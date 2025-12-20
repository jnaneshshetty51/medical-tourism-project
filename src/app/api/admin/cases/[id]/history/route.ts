import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Check if user is authenticated and is an admin
        if (!session || !session.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { action, details, performedBy } = body;

        if (!action || !details) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Create the case history entry
        const historyEntry = await prisma.caseHistory.create({
            data: {
                caseId: id,
                action: action, // e.g., 'PHONE_CALL', 'WHATSAPP_CHAT', 'IN_PERSON_MEETING'
                details: details,
                performedBy: performedBy || `Admin (${session.user.name})`,
            },
        });

        return NextResponse.json({ success: true, history: historyEntry });
    } catch (error) {
        console.error('Error creating case history:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
