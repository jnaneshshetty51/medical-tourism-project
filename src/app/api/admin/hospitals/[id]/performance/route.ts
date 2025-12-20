import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { calculateHospitalPerformance } from '@/lib/hospital-performance';

/**
 * GET /api/admin/hospitals/[id]/performance
 * Get hospital performance metrics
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
        const { searchParams } = new URL(request.url);
        const recalculate = searchParams.get('recalculate') === 'true';
        const period = (searchParams.get('period') as '7d' | '30d' | '90d' | 'all') || '30d';

        if (recalculate) {
            await calculateHospitalPerformance(id, period);
        }

        const metrics = await prisma.hospitalPerformanceMetrics.findUnique({
            where: { hospitalId: id },
            include: {
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                    },
                },
            },
        });

        if (!metrics) {
            // Calculate if doesn't exist
            await calculateHospitalPerformance(id, period);
            const newMetrics = await prisma.hospitalPerformanceMetrics.findUnique({
                where: { hospitalId: id },
            });
            return NextResponse.json({ metrics: newMetrics });
        }

        return NextResponse.json({ metrics });
    } catch (error) {
        console.error('Error fetching hospital performance:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

