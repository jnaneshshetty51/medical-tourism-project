import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET win/loss records for a hospital
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'HOSPITAL') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital ID from session
        const hospitalMembership = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalMembership) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const { searchParams } = new URL(req.url);
        const treatmentType = searchParams.get('treatmentType');
        const outcome = searchParams.get('outcome');

        const where: any = {
            hospitalId: hospitalMembership.hospitalId,
        };

        if (treatmentType) {
            where.treatmentType = treatmentType;
        }
        if (outcome) {
            where.outcome = outcome;
        }

        const records = await prisma.winLossRecord.findMany({
            where,
            orderBy: { decisionDate: 'desc' },
            take: 100, // Limit to last 100 records
        });

        return NextResponse.json({ records });
    } catch (error) {
        console.error('Error fetching win/loss records:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Add a new win/loss record
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'HOSPITAL') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalMembership = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalMembership) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const data = await req.json();

        // Validate required fields
        if (!data.outcome || !data.treatmentType) {
            return NextResponse.json(
                { error: 'Outcome and treatment type are required' },
                { status: 400 }
            );
        }

        const record = await prisma.winLossRecord.create({
            data: {
                hospitalId: hospitalMembership.hospitalId,
                caseId: data.caseId,
                competitorId: data.competitorId,
                outcome: data.outcome,
                treatmentType: data.treatmentType,
                quoteAmount: data.quoteAmount,
                competitorAmount: data.competitorAmount,
                reason: data.reason,
                decisionDate: data.decisionDate ? new Date(data.decisionDate) : new Date(),
                feedbackNotes: data.notes || data.feedbackNotes,
                decisionFactors: data.decisionFactors ? JSON.stringify(data.decisionFactors) : null,
                competitorsConsidered: data.competitorsConsidered ? JSON.stringify(data.competitorsConsidered) : null,
            },
        });

        return NextResponse.json({ record }, { status: 201 });
    } catch (error) {
        console.error('Error creating win/loss record:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

