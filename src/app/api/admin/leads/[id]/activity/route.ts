import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/admin/leads/[id]/activity - Add activity log
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const data = await request.json();

        const { type, description, metadata, wasSuccessful } = data;

        if (!type || !description) {
            return NextResponse.json({ error: 'Type and description are required' }, { status: 400 });
        }

        // Verify lead exists
        const lead = await prisma.hospitalLead.findUnique({
            where: { id },
        });

        if (!lead) {
            return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
        }

        const activity = await prisma.leadActivity.create({
            data: {
                leadId: id,
                type,
                description,
                metadata: metadata ? JSON.stringify(metadata) : null,
                wasSuccessful: wasSuccessful ?? true,
                performedBy: session.user.id,
            },
        });

        // Update lead last status/interaction if needed
        // Example: If converting to contacted, update status automatically? 
        // For now, we'll keep it manual or client-side driven updates.

        // However, always update lastContactedAt if it's an interaction
        if (['CALL_MADE', 'EMAIL_SENT', 'SMS_SENT', 'MEETING_SCHEDULED'].includes(type)) {
            await prisma.hospitalLead.update({
                where: { id },
                data: { lastContactedAt: new Date() }
            });
        }

        return NextResponse.json({ activity }, { status: 201 });
    } catch (error) {
        console.error('Error logging activity:', error);
        return NextResponse.json({ error: 'Failed to log activity' }, { status: 500 });
    }
}
