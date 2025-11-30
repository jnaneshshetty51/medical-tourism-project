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
        const staffId = searchParams.get('staffId');
        const limit = parseInt(searchParams.get('limit') || '50');
        const timeRange = searchParams.get('range') || '7d';

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        let startDate: Date;

        switch (timeRange) {
            case 'today':
                startDate = new Date(now);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            default:
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
        }

        // Get case history activities
        const caseHistory = await prisma.caseHistory.findMany({
            where: {
                ...(staffId && { performedBy: staffId }),
                createdAt: { gte: startDate, lte: now },
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: limit,
        });

        // Get audit log activities
        const auditLogs = await prisma.auditLog.findMany({
            where: {
                ...(staffId && { userId: staffId }),
                createdAt: { gte: startDate, lte: now },
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: limit,
        });

        // Get user info for staff members
        const staffUsers = await prisma.user.findMany({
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

        const staffMap = new Map(staffUsers.map((u) => [u.id, u]));

        // Combine and format activities
        const activities = [
            ...caseHistory.map((h) => {
                const staff = h.performedBy ? staffMap.get(h.performedBy) : null;
                return {
                    id: h.id,
                    type: 'case_history',
                    action: h.action,
                    description: h.details || `${h.action} on case`,
                    staff: staff
                        ? {
                              id: staff.id,
                              name: staff.name || 'Unknown',
                              email: staff.email || '',
                              image: staff.image,
                          }
                        : {
                              id: h.performedBy || 'system',
                              name: h.performedBy === 'SYSTEM' ? 'System' : 'Unknown',
                              email: '',
                              image: null,
                          },
                    case: h.case
                        ? {
                              id: h.case.id,
                              treatmentType: h.case.treatmentType,
                              patientName: h.case.patient?.user?.name || 'Unknown',
                          }
                        : null,
                    timestamp: h.createdAt,
                };
            }),
            ...auditLogs.map((a) => ({
                id: a.id,
                type: 'audit',
                action: a.action,
                description: a.description || a.action,
                staff: {
                    id: a.user.id,
                    name: a.user.name || 'Unknown',
                    email: a.user.email || '',
                    image: a.user.image,
                },
                case: null,
                timestamp: a.createdAt,
            })),
        ];

        // Sort by timestamp (most recent first)
        activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        // Limit to requested number
        const limitedActivities = activities.slice(0, limit);

        return NextResponse.json({
            activities: limitedActivities,
            total: activities.length,
            timeRange,
        });
    } catch (error) {
        console.error('Error fetching staff activity:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

