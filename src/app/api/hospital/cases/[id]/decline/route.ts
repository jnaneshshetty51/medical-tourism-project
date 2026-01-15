import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';
import { logAudit } from '@/lib/audit';
import { notifyCaseRejectionGracefully } from '@/lib/notificationService';

/**
 * POST /api/hospital/cases/[id]/decline
 * Allows a hospital to decline a case assignment with a reason.
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Ensure hospital has access to this case
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: { patient: true }
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        // Ensure hospital has access (exists in assignments or quotes)
        await ensureCaseAccess(caseId, hospitalId);

        const body = await request.json();
        const { reason } = body;

        // 1. Find the active assignment for this hospital
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId,
                status: 'PENDING'
            }
        });

        if (!assignment) {
            return NextResponse.json({ error: 'No pending assignment found for this hospital' }, { status: 404 });
        }

        // 2. Update Assignment Status
        await prisma.caseHospitalAssignment.update({
            where: { id: assignment.id },
            data: {
                status: 'REJECTED',
                // @ts-ignore - Prisma field added in schema
                rejectionReason: reason || 'Not specified'
            }
        });

        // 3. Log Internal Audit Trail (for Admins)
        await logAudit(
            session?.user?.id || 'HOSPITAL',
            'HOSPITAL_DECLINED_CASE',
            'CaseHospitalAssignment',
            assignment.id,
            { caseId, reason }
        );

        // 4. Log Case History (Internal)
        await logCaseHistory(
            caseId,
            'HOSPITAL_DECLINED',
            `Hospital declined assignment. Reason: ${reason || 'Not specified'}`,
            session?.user?.email || 'HOSPITAL'
        );

        // 5. Graceful Patient Notification
        if (caseRecord.patient?.id) {
            await notifyCaseRejectionGracefully(caseId, caseRecord.patient.id);
        }

        return NextResponse.json({ success: true, message: 'Case declined gracefully' });
    } catch (error: any) {
        console.error('Error declining case:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
