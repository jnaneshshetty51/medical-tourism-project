import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

/**
 * POST /api/hospital/cases/[id]/medical-opinion
 * Allows a hospital to submit a formal medical opinion for a case.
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
        const { recommendation, procedureDetails, expectedStay, risks, submittedBy } = body;

        if (!recommendation) {
            return NextResponse.json(
                { error: 'recommendation is required' },
                { status: 400 }
            );
        }

        // Create the MedicalOpinion record
        await prisma.medicalOpinion.create({
            data: {
                caseId,
                hospitalId,
                providedBy: submittedBy || session?.user?.name || 'Hospital',
                clinicalAssessment: recommendation,
                treatmentRecommendation: procedureDetails || '',
                estimatedDuration: expectedStay || '',
                risksAndBenefits: risks || '',
                status: 'SUBMITTED',
                isPrimary: true,
            },
        });

        // Update the approved assignment with the opinion payload and mark as SUBMITTED
        await prisma.caseHospitalAssignment.updateMany({
            where: {
                caseId,
                hospitalId,
                status: 'APPROVED',
            },
            data: {
                medicalOpinion: JSON.stringify(body),
                status: 'SUBMITTED',
            },
        });

        // Update case status to OPINION_SUBMITTED
        await prisma.case.update({
            where: { id: caseId },
            data: { status: 'OPINION_SUBMITTED' },
        });

        // Log case history
        await logCaseHistory(
            caseId,
            'MEDICAL_OPINION_SUBMITTED',
            'Hospital submitted a medical opinion',
            session?.user?.email || 'HOSPITAL'
        );

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error submitting medical opinion:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
