import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import { recalculateAllHospitalPerformance } from '@/lib/hospital-performance';

/**
 * POST /api/admin/hospitals/performance/recalculate
 * Recalculate performance metrics for all hospitals
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const period = (body.period as '7d' | '30d' | '90d' | 'all') || '30d';

        // Run in background (don't wait)
        recalculateAllHospitalPerformance(period).catch(err => {
            console.error('Error recalculating hospital performance:', err);
        });

        return NextResponse.json({
            success: true,
            message: 'Hospital performance recalculation started in background',
        });
    } catch (error) {
        console.error('Error initiating performance recalculation:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

