import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

/**
 * POST /api/hospital/cases/[id]/schedule-admission
 * Allows a hospital to schedule a patient admission with key dates.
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
        const { admissionDate, surgeryDate, preOpDate, bedConfirmed, notes } = body;

        if (!admissionDate) {
            return NextResponse.json(
                { error: 'admissionDate is required' },
                { status: 400 }
            );
        }

        // Update case with admission schedule details
        await prisma.case.update({
            where: { id: caseId },
            data: {
                status: 'ADMISSION_SCHEDULED',
                admissionGuide: JSON.stringify({
                    admissionDate,
                    surgeryDate: surgeryDate || null,
                    preOpDate: preOpDate || null,
                    bedConfirmed: bedConfirmed ?? false,
                    notes: notes || null,
                }),
            },
        });

        // Log case history
        await logCaseHistory(
            caseId,
            'ADMISSION_SCHEDULED',
            `Hospital scheduled admission for ${admissionDate}`,
            session?.user?.email || 'HOSPITAL'
        );

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error scheduling admission:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
