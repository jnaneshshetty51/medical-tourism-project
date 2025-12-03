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

        const { searchParams } = new URL(request.url);
        const timeRange = searchParams.get('range') || '30d';

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        let startDate: Date;
        let endDate: Date = now;

        switch (timeRange) {
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            default:
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
        }

        // Get all staff members
        const staffMembers = await prisma.user.findMany({
            where: {
                role: { in: ['STAFF', 'SUPER_ADMIN'] },
            },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
            },
        });

        // Calculate performance metrics for each staff member
        const staffPerformance = await Promise.all(
            staffMembers.map(async (staff) => {
                // Get assigned cases
                const assignedCases = await prisma.case.findMany({
                    where: {
                        assignedToId: staff.id,
                        createdAt: { gte: startDate, lte: endDate },
                    },
                    include: {
                        history: {
                            where: {
                                performedBy: staff.id,
                            },
                            orderBy: { createdAt: 'asc' },
                        },
                        messages: {
                            where: {
                                senderId: staff.id,
                            },
                        },
                    },
                });

                // Calculate metrics
                const totalCases = assignedCases.length;
                const activeCases = assignedCases.filter((c) =>
                    ['NEW', 'QUOTE_SHARED', 'IN_PROGRESS'].includes(c.status)
                ).length;
                const closedCases = assignedCases.filter((c) => c.status === 'CLOSED').length;

                // Calculate average response time (time from case assignment to first action)
                let totalResponseTime = 0;
                let responseTimeCount = 0;

                assignedCases.forEach((c) => {
                    const staffHistory = c.history.filter((h) => h.performedBy === staff.id);
                    if (staffHistory.length > 0) {
                        const firstAction = staffHistory[0];
                        const assignmentTime = c.createdAt;
                        const responseTime = firstAction.createdAt.getTime() - assignmentTime.getTime();
                        if (responseTime > 0) {
                            totalResponseTime += responseTime;
                            responseTimeCount++;
                        }
                    }
                });

                const avgResponseTimeMinutes =
                    responseTimeCount > 0 ? Math.round(totalResponseTime / responseTimeCount / (1000 * 60)) : 0;

                // Calculate average resolution time (time from assignment to closure)
                let totalResolutionTime = 0;
                let resolutionCount = 0;

                assignedCases
                    .filter((c) => c.status === 'CLOSED')
                    .forEach((c) => {
                        const assignmentTime = c.createdAt;
                        const closureTime = c.updatedAt;
                        const resolutionTime = closureTime.getTime() - assignmentTime.getTime();
                        if (resolutionTime > 0) {
                            totalResolutionTime += resolutionTime;
                            resolutionCount++;
                        }
                    });

                const avgResolutionTimeDays =
                    resolutionCount > 0
                        ? Math.round((totalResolutionTime / resolutionCount) / (1000 * 60 * 60 * 24) * 10) / 10
                        : 0;

                // Count messages sent
                const messagesSent = assignedCases.reduce((sum, c) => sum + c.messages.length, 0);

                // Count tasks completed
                const tasksCompleted = await prisma.caseTask.count({
                    where: {
                        assignedToId: staff.id,
                        status: 'COMPLETED',
                        updatedAt: { gte: startDate, lte: endDate },
                    },
                });

                // Get recent activity count
                const recentActivity = await prisma.caseHistory.count({
                    where: {
                        performedBy: staff.id,
                        createdAt: { gte: startDate, lte: endDate },
                    },
                });

                return {
                    id: staff.id,
                    name: staff.name || 'Unknown',
                    email: staff.email || '',
                    image: staff.image,
                    metrics: {
                        totalCases,
                        activeCases,
                        closedCases,
                        avgResponseTimeMinutes,
                        avgResolutionTimeDays,
                        messagesSent,
                        tasksCompleted,
                        recentActivity,
                    },
                };
            })
        );

        // Sort by total cases (descending)
        staffPerformance.sort((a, b) => b.metrics.totalCases - a.metrics.totalCases);

        return NextResponse.json({
            staffPerformance,
            timeRange,
            period: {
                start: startDate.toISOString(),
                end: endDate.toISOString(),
            },
        });
    } catch (error) {
        console.error('Error fetching staff performance:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

