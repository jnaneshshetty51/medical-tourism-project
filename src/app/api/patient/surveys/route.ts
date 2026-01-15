import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET all surveys for the patient
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status'); // 'pending', 'completed', 'all'

        const where: any = {
            patientId: session.user.id,
        };

        if (status === 'pending') {
            where.responses = { none: {} };
        } else if (status === 'completed') {
            where.responses = { some: {} };
        }

        const surveys = await prisma.survey.findMany({
            where,
            include: {
                template: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        surveyType: true,
                        hasNPS: true,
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
                        answer: true,
                        npsScore: true,
                        ratingScore: true,
                    },
                },
            },
            orderBy: { sentAt: 'desc' },
        });

        // Parse questions JSON for each survey
        const surveysWithParsedQuestions = surveys.map(survey => ({
            ...survey,
            questions: JSON.parse(survey.questions || '[]'),
        }));

        return NextResponse.json({
            surveys: surveysWithParsedQuestions,
        });
    } catch (error) {
        console.error('Error fetching surveys:', error);
        return NextResponse.json(
            { error: 'Failed to fetch surveys' },
            { status: 500 }
        );
    }
}

// POST submit survey response
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { surveyId, responses } = await request.json();

        if (!surveyId || !Array.isArray(responses)) {
            return NextResponse.json(
                { error: 'Invalid request body' },
                { status: 400 }
            );
        }

        // Verify survey belongs to patient
        const survey = await prisma.survey.findFirst({
            where: {
                id: surveyId,
                patientId: session.user.id,
            },
            include: {
                template: true,
            },
        });

        if (!survey) {
            return NextResponse.json(
                { error: 'Survey not found' },
                { status: 404 }
            );
        }

        // Check if already responded
        const existingResponse = await prisma.surveyResponse.findFirst({
            where: { surveyId },
        });

        if (existingResponse) {
            return NextResponse.json(
                { error: 'Survey already responded' },
                { status: 400 }
            );
        }

        // Parse questions to get question details
        const questions = JSON.parse(survey.questions || '[]');

        // Create responses
        const responsePromises = responses.map((response: any) => {
            const question = questions.find((q: any) => q.id === response.questionId);
            if (!question) return null;

            let npsScore = null;
            let npsCategory = null;
            let ratingScore = null;

            if (question.type === 'NPS' && typeof response.answer === 'number') {
                npsScore = response.answer;
                if (npsScore >= 9) npsCategory = 'PROMOTER';
                else if (npsScore >= 7) npsCategory = 'PASSIVE';
                else npsCategory = 'DETRACTOR';
            }

            if (question.type === 'RATING' && typeof response.answer === 'number') {
                ratingScore = response.answer;
            }

            return prisma.surveyResponse.create({
                data: {
                    surveyId,
                    questionId: response.questionId,
                    questionText: question.question,
                    questionType: question.type,
                    answer: typeof response.answer === 'object'
                        ? JSON.stringify(response.answer)
                        : String(response.answer),
                    npsScore,
                    npsCategory,
                    ratingScore,
                },
            });
        });

        await Promise.all(responsePromises.filter(Boolean));

        // Update survey respondedAt
        await prisma.survey.update({
            where: { id: surveyId },
            data: { respondedAt: new Date() },
        });

        // Create NPS record if applicable
        const npsResponse = responses.find((r: any) => {
            const question = questions.find((q: any) => q.id === r.questionId);
            return question?.type === 'NPS';
        });

        if (npsResponse && survey.template.hasNPS) {
            const npsScore = parseInt(npsResponse.answer);
            const now = new Date();
            await prisma.nPSRecord.upsert({
                where: {
                    hospitalId_month_year_treatmentType: {
                        hospitalId: survey.hospitalId,
                        month: now.getMonth() + 1,
                        year: now.getFullYear(),
                        treatmentType: undefined as any,
                    },
                },
                update: {
                    totalResponses: { increment: 1 },
                    promoters: npsScore >= 9 ? { increment: 1 } : undefined,
                    passives: npsScore >= 7 && npsScore <= 8 ? { increment: 1 } : undefined,
                    detractors: npsScore <= 6 ? { increment: 1 } : undefined,
                },
                create: {
                    hospitalId: survey.hospitalId,
                    month: now.getMonth() + 1,
                    year: now.getFullYear(),
                    totalResponses: 1,
                    promoters: npsScore >= 9 ? 1 : 0,
                    passives: npsScore >= 7 && npsScore <= 8 ? 1 : 0,
                    detractors: npsScore <= 6 ? 1 : 0,
                    npsScore: npsScore >= 9 ? 100 : npsScore >= 7 ? 0 : -100,
                },
            });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error submitting survey:', error);
        return NextResponse.json(
            { error: 'Failed to submit survey' },
            { status: 500 }
        );
    }
}

