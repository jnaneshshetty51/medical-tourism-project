import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { getRankedHospitalsForCase } from '@/lib/hospital-performance';

/**
 * GET /api/admin/cases/[id]/hospitals/ranked
 * Get hospitals ranked by performance for this case
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const caseData = await prisma.case.findUnique({
            where: { id },
            select: {
                treatmentType: true,
                destinationCity: true,
                destinationCountry: true,
            },
        });

        if (!caseData) {
            return NextResponse.json(
                { error: 'Case not found' },
                { status: 404 }
            );
        }

        const rankedHospitals = await getRankedHospitalsForCase(caseData, 20);

        return NextResponse.json({ hospitals: rankedHospitals });
    } catch (error) {
        console.error('Error fetching ranked hospitals:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

