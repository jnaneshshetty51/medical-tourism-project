import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { updateCaseStatus } from '@/lib/notifications';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId, ratingHospital, ratingService, comment, wouldRecommend = true, consentToPublish = false } = await request.json();

        if (!caseId || !ratingHospital || !ratingService) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        if (ratingHospital < 1 || ratingHospital > 5 || ratingService < 1 || ratingService > 5) {
            return NextResponse.json({ error: 'Ratings must be between 1 and 5' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const review = await prisma.caseReview.upsert({
            where: { caseId },
            create: {
                caseId,
                ratingHospital,
                ratingService,
                comment,
                wouldRecommend,
                consentToPublish,
                isPublic: consentToPublish,
            },
            update: {
                ratingHospital,
                ratingService,
                comment,
                wouldRecommend,
                consentToPublish,
                isPublic: consentToPublish,
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        destinationCity: true,
                    },
                },
            },
        });

        // Automatically close the case upon feedback submission
        await updateCaseStatus(caseId, 'CLOSED', session.user.id);

        return NextResponse.json({ review });
    } catch (error) {
        console.error('Error submitting feedback:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

