import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET specific survey details
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const survey = await prisma.survey.findFirst({
            where: {
                id,
                patientId: session.user.id,
            },
            include: {
                template: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        surveyType: true,
                        hasNPS: true,
                        npsQuestion: true,
                    },
                },
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                    },
                },
                hospital: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                responses: {
                    select: {
                        id: true,
                        questionId: true,
                        questionText: true,
                        questionType: true,
                        answer: true,
                        npsScore: true,
                        ratingScore: true,
                    },
                },
            },
        });

        if (!survey) {
            return NextResponse.json(
                { error: 'Survey not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            survey: {
                ...survey,
                questions: JSON.parse(survey.questions || '[]'),
            },
        });
    } catch (error) {
        console.error('Error fetching survey:', error);
        return NextResponse.json(
            { error: 'Failed to fetch survey' },
            { status: 500 }
        );
    }
}

