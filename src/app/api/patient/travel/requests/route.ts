import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId, type, details } = await request.json();

        if (!caseId || !type) {
            return NextResponse.json(
                { error: 'caseId and type are required' },
                { status: 400 }
            );
        }

        const caseRecord = await prisma.case.findFirst({
            where: {
                id: caseId,
                patientId: session.user.id,
            },
            include: {
                travelPlan: true,
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        let travelPlan = caseRecord.travelPlan;
        if (!travelPlan) {
            travelPlan = await prisma.travelPlan.create({
                data: {
                    caseId,
                },
            });
        }

        const requestRecord = await prisma.travelRequest.create({
            data: {
                travelPlanId: travelPlan.id,
                type,
                details,
            },
        });

        await logCaseHistory(
            caseId,
            'TRAVEL_REQUEST_CREATED',
            `Travel assistance requested: ${type}${details ? ` - ${details}` : ''}`,
            session.user.id
        );

        return NextResponse.json({ request: requestRecord }, { status: 201 });
    } catch (error) {
        console.error('Error creating travel request:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

