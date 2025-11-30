import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get all staff members with their case assignments
        const staffMembers = await prisma.user.findMany({
            where: {
                role: { in: ['STAFF', 'SUPER_ADMIN'] },
            },
            include: {
                assignedCases: {
                    where: {
                        status: { in: ['NEW', 'QUOTE_SHARED', 'IN_PROGRESS'] },
                    },
                },
                assignedTasks: {
                    where: {
                        status: { in: ['PENDING', 'IN_PROGRESS'] },
                    },
                },
            },
            select: {
                id: true,
                name: true,
                email: true,
                assignedCases: {
                    select: {
                        id: true,
                        status: true,
                    },
                },
                assignedTasks: {
                    select: {
                        id: true,
                        status: true,
                        dueDate: true,
                    },
                },
            },
        });

        // Calculate workload distribution
        const workload = staffMembers.map((staff) => {
            const activeCases = staff.assignedCases.length;
            const pendingTasks = staff.assignedTasks.filter((t) => t.status === 'PENDING').length;
            const inProgressTasks = staff.assignedTasks.filter((t) => t.status === 'IN_PROGRESS').length;
            const overdueTasks = staff.assignedTasks.filter(
                (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED'
            ).length;

            const totalWorkload = activeCases + pendingTasks + inProgressTasks;

            return {
                id: staff.id,
                name: staff.name || 'Unknown',
                email: staff.email || '',
                activeCases,
                pendingTasks,
                inProgressTasks,
                overdueTasks,
                totalWorkload,
            };
        });

        // Sort by total workload (descending)
        workload.sort((a, b) => b.totalWorkload - a.totalWorkload);

        // Calculate unassigned cases
        const unassignedCases = await prisma.case.count({
            where: {
                status: { in: ['NEW', 'QUOTE_SHARED', 'IN_PROGRESS'] },
                assignedToId: null,
            },
        });

        return NextResponse.json({
            workload,
            unassignedCases,
            totalStaff: staffMembers.length,
        });
    } catch (error) {
        console.error('Error fetching workload distribution:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

