import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { detectAdminNextActions } from '@/lib/next-action-detector';

/**
 * GET /api/admin/dashboard/next-actions
 * Get next actions for admin dashboard
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch cases pending review
        const pendingReviewCases = await prisma.case.findMany({
            where: {
                status: 'PENDING_REVIEW',
            },
            take: 10,
        });

        // Fetch unassigned cases
        const unassignedCases = await prisma.case.findMany({
            where: {
                status: 'NEW',
                assignedToId: null,
            },
            take: 10,
        });

        // Fetch pending tasks
        const tasks = await prisma.caseTask.findMany({
            where: {
                status: 'PENDING',
            },
            take: 10,
        });

        const allCases = [...pendingReviewCases, ...unassignedCases];
        const actions = detectAdminNextActions(allCases, tasks);

        return NextResponse.json({ actions });
    } catch (error) {
        console.error('Error fetching next actions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

