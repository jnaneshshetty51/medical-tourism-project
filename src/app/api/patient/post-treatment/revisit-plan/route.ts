import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId, preferredDate, notes, travelNeeds } = await request.json();

        if (!caseId) {
            return NextResponse.json({ error: 'Case is required' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const revisitPlan = await prisma.revisitPlan.create({
            data: {
                caseId,
                preferredDate: preferredDate ? new Date(preferredDate) : undefined,
                notes,
                travelNeeds,
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ revisitPlan });
    } catch (error) {
        console.error('Error creating revisit plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id, preferredDate, notes, travelNeeds } = await request.json();

        if (!id) {
            return NextResponse.json({ error: 'Revisit plan id is required' }, { status: 400 });
        }

        const revisitPlan = await prisma.revisitPlan.findFirst({
            where: { id, case: { patientId: session.user.id } },
        });

        if (!revisitPlan) {
            return NextResponse.json({ error: 'Revisit plan not found' }, { status: 404 });
        }

        const updated = await prisma.revisitPlan.update({
            where: { id },
            data: {
                preferredDate: preferredDate ? new Date(preferredDate) : revisitPlan.preferredDate,
                notes: typeof notes === 'string' ? notes : revisitPlan.notes,
                travelNeeds: typeof travelNeeds === 'string' ? travelNeeds : revisitPlan.travelNeeds,
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ revisitPlan: updated });
    } catch (error) {
        console.error('Error updating revisit plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

