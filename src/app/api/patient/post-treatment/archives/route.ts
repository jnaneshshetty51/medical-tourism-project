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

        const { caseId, title, description, documentUrl, category, retentionPeriod } = await request.json();

        if (!caseId || !title) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const archive = await prisma.medicalRecordArchive.create({
            data: {
                caseId,
                title,
                description,
                documentUrl,
                category,
                retentionPeriod,
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ archive });
    } catch (error) {
        console.error('Error creating medical record archive entry:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

