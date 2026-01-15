import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await request.json();

        if (!caseId) {
            return NextResponse.json({ error: 'Case id is required' }, { status: 400 });
        }

        const closure = await prisma.caseClosure.findFirst({
            where: { caseId, case: { patientId: session.user.id } },
        });

        if (!closure) {
            return NextResponse.json({ error: 'Case closure not found' }, { status: 404 });
        }

        const updated = await prisma.caseClosure.update({
            where: { caseId },
            data: {
                patientAcknowledged: true,
                acknowledgedAt: new Date(),
                status: closure.status === 'READY' ? 'ACKNOWLEDGED' : closure.status,
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true, status: true },
                },
            },
        });

        return NextResponse.json({ caseClosure: updated });
    } catch (error) {
        console.error('Error acknowledging case closure:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

