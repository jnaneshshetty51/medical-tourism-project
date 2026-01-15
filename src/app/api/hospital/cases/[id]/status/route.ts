import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { updateCaseStatus } from '@/lib/notifications';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        const body = await request.json();
        const { status } = body;

        if (status !== 'COMPLETED') {
            return NextResponse.json({ error: 'Hospitals can only mark cases as COMPLETED through this endpoint' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { status: true }
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.status === 'CLOSED') {
            return NextResponse.json({ error: 'Cannot update a closed case' }, { status: 400 });
        }

        await updateCaseStatus(caseId, 'COMPLETED', session?.user?.id || 'HOSPITAL');

        return NextResponse.json({ success: true, status: 'COMPLETED' });
    } catch (error: any) {
        console.error('Error updating case status by hospital:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
