import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { detectHospitalNextActions } from '@/lib/next-action-detector';

/**
 * GET /api/hospital/dashboard/next-actions
 * Get next actions for hospital dashboard
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        // Fetch hospital assignments
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: {
                hospitalId: hospitalUser.hospitalId,
                status: { in: ['PENDING', 'SUBMITTED'] },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Fetch pending quotes
        const quotes = await prisma.quote.findMany({
            where: {
                hospitalId: hospitalUser.hospitalId,
                status: { in: ['DRAFT'] },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Fetch tasks (if task system exists for hospitals)
        const tasks: any[] = []; // Can be enhanced with actual task fetching

        const actions = detectHospitalNextActions(assignments, quotes, tasks);

        return NextResponse.json({ actions });
    } catch (error) {
        console.error('Error fetching next actions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

