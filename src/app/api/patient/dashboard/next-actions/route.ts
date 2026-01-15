import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { detectPatientNextActions } from '@/lib/next-action-detector';

/**
 * GET /api/patient/dashboard/next-actions
 * Get next actions for patient dashboard
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch patient cases with all related data
        const cases = await prisma.case.findMany({
            where: {
                patientId: session.user.id,
            },
            include: {
                quotes: {
                    where: {
                        moderationStatus: 'APPROVED',
                    },
                },
                payments: true,
                medicalOpinions: {
                    where: {
                        status: 'SHARED_WITH_PATIENT',
                    },
                },
                travelPlan: true,
                travelCoordination: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Parse documents for each case
        const casesWithDocuments = cases.map(c => ({
            ...c,
            documents: c.documents ? JSON.parse(c.documents) : [],
        }));

        const actions = detectPatientNextActions(casesWithDocuments);

        return NextResponse.json({ actions });
    } catch (error) {
        console.error('Error fetching next actions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

