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

        const { caseId, fiscalYear, description } = await request.json();

        if (!caseId || !fiscalYear) {
            return NextResponse.json({ error: 'Case and fiscal year are required' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const taxDocument = await prisma.taxDocument.create({
            data: {
                caseId,
                fiscalYear,
                description,
                status: 'REQUESTED',
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ taxDocument });
    } catch (error) {
        console.error('Error requesting tax document:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

