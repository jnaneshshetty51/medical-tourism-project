import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/cases/[id]/medical-opinions
 * Get all medical opinions for a case
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const opinions = await prisma.medicalOpinion.findMany({
            where: { caseId: id },
            include: {
                doctor: {
                    select: {
                        id: true,
                        name: true,
                        specialization: true,
                        credentials: true,
                    },
                },
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({ opinions });
    } catch (error) {
        console.error('Error fetching medical opinions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/admin/cases/[id]/medical-opinions
 * Create a new medical opinion (clinical assessment)
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();

        const {
            doctorId,
            hospitalId,
            providedBy,
            credentials,
            specialization,
            clinicalAssessment,
            diagnosis,
            treatmentRecommendation,
            treatmentPlan,
            risksAndBenefits,
            alternatives,
            urgency,
            estimatedDuration,
            recoveryTime,
            supportingDocuments,
            testRecommendations,
            preTreatmentRequirements,
            isPrimary,
            isSecondOpinion,
        } = body;

        if (!clinicalAssessment) {
            return NextResponse.json(
                { error: 'Clinical assessment is required' },
                { status: 400 }
            );
        }

        const opinion = await prisma.medicalOpinion.create({
            data: {
                caseId: id,
                doctorId: doctorId || null,
                hospitalId: hospitalId || null,
                providedBy: providedBy || 'Medical Professional',
                credentials: credentials || null,
                specialization: specialization || null,
                clinicalAssessment,
                diagnosis: diagnosis || null,
                treatmentRecommendation: treatmentRecommendation || null,
                treatmentPlan: treatmentPlan || null,
                risksAndBenefits: risksAndBenefits || null,
                alternatives: alternatives || null,
                urgency: urgency || null,
                estimatedDuration: estimatedDuration || null,
                recoveryTime: recoveryTime || null,
                supportingDocuments: supportingDocuments ? JSON.stringify(supportingDocuments) : null,
                testRecommendations: testRecommendations || null,
                preTreatmentRequirements: preTreatmentRequirements || null,
                status: 'SUBMITTED',
                moderationStatus: 'PENDING',
                isPrimary: isPrimary || false,
                isSecondOpinion: isSecondOpinion || false,
            },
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
        await prisma.caseHistory.create({
            data: {
                caseId: id,
                action: 'MEDICAL_OPINION_SUBMITTED',
                details: `Medical opinion submitted by ${providedBy || 'Medical Professional'}`,
                performedBy: session.user?.id || 'system',
            },
        });

        return NextResponse.json({ opinion }, { status: 201 });
    } catch (error) {
        console.error('Error creating medical opinion:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

