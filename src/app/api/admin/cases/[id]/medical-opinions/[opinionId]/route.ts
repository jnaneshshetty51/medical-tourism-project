import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * PUT /api/admin/cases/[id]/medical-opinions/[opinionId]
 * Update a medical opinion
 */
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string; opinionId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id, opinionId } = await params;
        const body = await request.json();

        const updateData: any = {
            updatedAt: new Date(),
        };

        // Allow updating all fields
        if (body.clinicalAssessment !== undefined) updateData.clinicalAssessment = body.clinicalAssessment;
        if (body.diagnosis !== undefined) updateData.diagnosis = body.diagnosis;
        if (body.treatmentRecommendation !== undefined) updateData.treatmentRecommendation = body.treatmentRecommendation;
        if (body.treatmentPlan !== undefined) updateData.treatmentPlan = body.treatmentPlan;
        if (body.risksAndBenefits !== undefined) updateData.risksAndBenefits = body.risksAndBenefits;
        if (body.alternatives !== undefined) updateData.alternatives = body.alternatives;
        if (body.urgency !== undefined) updateData.urgency = body.urgency;
        if (body.status !== undefined) updateData.status = body.status;
        if (body.moderationStatus !== undefined) {
            updateData.moderationStatus = body.moderationStatus;
            if (body.moderationStatus === 'APPROVED') {
                updateData.approvedBy = session.user?.id;
                updateData.approvedAt = new Date();
            }
        }
        if (body.moderationNotes !== undefined) updateData.moderationNotes = body.moderationNotes;
        if (body.sharedWithPatientAt !== undefined) updateData.sharedWithPatientAt = body.sharedWithPatientAt ? new Date() : null;

        const opinion = await prisma.medicalOpinion.update({
            where: { id: opinionId },
            data: updateData,
            include: {
                doctor: {
                    select: {
                        id: true,
                        name: true,
                        specialization: true,
                    },
                },
                hospital: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        // Create history entry
        if (body.moderationStatus === 'APPROVED') {
            await prisma.caseHistory.create({
                data: {
                    caseId: id,
                    action: 'MEDICAL_OPINION_APPROVED',
                    details: `Medical opinion approved and ready to share with patient`,
                    performedBy: session.user?.id || 'system',
                },
            });
        }

        return NextResponse.json({ opinion });
    } catch (error) {
        console.error('Error updating medical opinion:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/admin/cases/[id]/medical-opinions/[opinionId]
 * Delete a medical opinion
 */
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string; opinionId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { opinionId } = await params;

        await prisma.medicalOpinion.delete({
            where: { id: opinionId },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting medical opinion:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

