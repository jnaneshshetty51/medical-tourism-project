import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logAudit } from '@/lib/audit';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify user is a doctor
        if (session.user.role !== 'DOCTOR') {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { accepted } = body;

        if (accepted !== true) {
            return NextResponse.json({ error: 'Compliance acceptance is required' }, { status: 400 });
        }

        const doctor = await prisma.doctor.updateMany({
            where: { userId: session.user.id },
            data: {
                hasAcceptedDisclaimer: true,
                lastComplianceAcknowledge: new Date(),
            },
        });

        if (doctor.count === 0) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Log compliance acceptance
        await logAudit(session.user.id, 'COMPLIANCE_ACCEPTED', 'Doctor', session.user.id, {
            timestamp: new Date().toISOString()
        });

        return NextResponse.json({
            success: true,
            message: 'Compliance acknowledged successfully',
        });
    } catch (error) {
        console.error('Error updating compliance:', error);
        return NextResponse.json(
            { error: 'Failed to update compliance status' },
            { status: 500 }
        );
    }
}
