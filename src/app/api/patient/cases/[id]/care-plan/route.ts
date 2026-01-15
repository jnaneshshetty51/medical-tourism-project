import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const sectionFieldMap: Record<string, keyof import('@prisma/client').Case> = {
    treatmentTimeline: 'treatmentTimeline',
    preTreatmentChecklist: 'preTreatmentChecklist',
    admissionGuide: 'admissionGuide',
    postTreatmentCare: 'postTreatmentCare',
    followUpSchedule: 'followUpSchedule',
    medicationPlan: 'medicationPlan',
    recoveryProgress: 'recoveryProgress',
    dischargeSummary: 'dischargeSummary',
    testResults: 'testResults',
};

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { section, data } = body;

        if (!section || typeof data === 'undefined') {
            return NextResponse.json(
                { error: 'Section and data are required' },
                { status: 400 }
            );
        }

        const field = sectionFieldMap[section];
        if (!field) {
            return NextResponse.json(
                { error: 'Invalid section' },
                { status: 400 }
            );
        }

        const caseRecord = await prisma.case.findUnique({
            where: { id },
            select: { patientId: true },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const serialized = JSON.stringify(data);

        const updatedCase = await prisma.case.update({
            where: { id },
            data: { [field]: serialized },
            select: { id: true, [field]: true },
        });

        return NextResponse.json({
            success: true,
            section,
            data,
        });
    } catch (error) {
        console.error('Error updating care plan section:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

