import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

/**
 * POST /api/hospital/cases/[id]/request-reports
 * Allows a hospital to request additional reports/info from the patient.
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
        await ensureCaseAccess(caseId, hospitalId);

        const body = await request.json();
        const { notes } = body;

        if (!notes || typeof notes !== 'string' || notes.trim() === '') {
            return NextResponse.json(
                { error: 'notes field is required' },
                { status: 400 }
            );
        }

        // Update case status and internal notes
        await prisma.case.update({
            where: { id: caseId },
            data: {
                status: 'ADDITIONAL_INFO_REQUESTED',
                internalNotes: notes,
            },
        });

        // Create a clarification message visible to the patient
        await prisma.message.create({
            data: {
                caseId,
                content: notes,
                senderId: session!.user!.id,
                type: 'CLARIFICATION',
                metadata: JSON.stringify({
                    urgency: 'MEDIUM',
                    subject: 'Additional Reports Requested',
                }),
            },
        });

        // Log case history
        await logCaseHistory(
            caseId,
            'REPORTS_REQUESTED',
            `Hospital requested additional reports: ${notes}`,
            session?.user?.email || 'HOSPITAL'
        );

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error requesting reports:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
