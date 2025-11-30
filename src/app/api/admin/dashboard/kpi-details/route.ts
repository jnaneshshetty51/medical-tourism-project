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
        const kpiId = searchParams.get('kpi');
        const timeRange = searchParams.get('range') || '7d';

        if (!kpiId) {
            return NextResponse.json({ error: 'KPI ID is required' }, { status: 400 });
        }

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        let startDate: Date;
        let endDate: Date = now;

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
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            default:
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
        }

        let details: any[] = [];
        let breakdown: any = null;

        switch (kpiId) {
            case 'kpi-new-cases':
                const newCases = await prisma.case.findMany({
                    where: {
                        createdAt: { gte: startDate, lte: endDate },
                    },
                    include: {
                        patient: {
                            include: {
                                user: { select: { name: true, email: true } },
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                });

                details = newCases.map((c) => ({
                    id: c.id,
                    label: c.patient?.user?.name || 'Unknown Patient',
                    value: c.treatmentType || 'N/A',
                    link: `/admin/cases/${c.id}`,
                }));

                const statusBreakdown = await prisma.case.groupBy({
                    by: ['status'],
                    where: {
                        createdAt: { gte: startDate, lte: endDate },
                    },
                    _count: { status: true },
                });

                breakdown = statusBreakdown.reduce((acc, item) => {
                    acc[item.status] = item._count.status;
                    return acc;
                }, {} as Record<string, number>);
                break;

            case 'kpi-active-cases':
                const activeCases = await prisma.case.findMany({
                    where: {
                        status: { in: ['NEW', 'QUOTE_SHARED', 'IN_PROGRESS'] },
                    },
                    include: {
                        patient: {
                            include: {
                                user: { select: { name: true, email: true } },
                            },
                        },
                    },
                    orderBy: { updatedAt: 'desc' },
                    take: 10,
                });

                details = activeCases.map((c) => ({
                    id: c.id,
                    label: c.patient?.user?.name || 'Unknown Patient',
                    value: c.status,
                    link: `/admin/cases/${c.id}`,
                }));

                const activeStatusBreakdown = await prisma.case.groupBy({
                    by: ['status'],
                    where: {
                        status: { in: ['NEW', 'QUOTE_SHARED', 'IN_PROGRESS'] },
                    },
                    _count: { status: true },
                });

                breakdown = activeStatusBreakdown.reduce((acc, item) => {
                    acc[item.status] = item._count.status;
                    return acc;
                }, {} as Record<string, number>);
                break;

            case 'kpi-total-patients':
                const patients = await prisma.user.findMany({
                    where: {
                        role: 'PATIENT',
                        createdAt: { gte: startDate, lte: endDate },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                });

                details = patients.map((p) => ({
                    id: p.id,
                    label: p.name || p.email || 'Unknown',
                    value: p.email || 'N/A',
                    link: `/admin/patients?search=${encodeURIComponent(p.email || '')}`,
                }));

                const countryBreakdown = await prisma.user.groupBy({
                    by: ['country'],
                    where: {
                        role: 'PATIENT',
                        createdAt: { gte: startDate, lte: endDate },
                        country: { not: null },
                    },
                    _count: { country: true },
                });

                breakdown = countryBreakdown.reduce((acc, item) => {
                    acc[item.country || 'Unknown'] = item._count.country;
                    return acc;
                }, {} as Record<string, number>);
                break;

            case 'kpi-revenue':
                const payments = await prisma.payment.findMany({
                    where: {
                        status: 'SUCCESS',
                        createdAt: { gte: startDate, lte: endDate },
                    },
                    include: {
                        case: {
                            include: {
                                patient: {
                                    include: {
                                        user: { select: { name: true } },
                                    },
                                },
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                });

                details = payments.map((p) => ({
                    id: p.id,
                    label: p.case?.patient?.user?.name || 'Unknown',
                    value: `$${p.amount.toLocaleString()}`,
                    link: `/admin/finance?paymentId=${p.id}`,
                }));

                const methodBreakdown = await prisma.payment.groupBy({
                    by: ['method'],
                    where: {
                        status: 'SUCCESS',
                        createdAt: { gte: startDate, lte: endDate },
                        method: { not: null },
                    },
                    _sum: { amount: true },
                });

                breakdown = methodBreakdown.reduce((acc, item) => {
                    acc[item.method || 'Unknown'] = `$${item._sum.amount?.toLocaleString() || '0'}`;
                    return acc;
                }, {} as Record<string, string>);
                break;

            case 'kpi-pending-payments':
                const pendingPayments = await prisma.payment.findMany({
                    where: {
                        status: 'PENDING',
                    },
                    include: {
                        case: {
                            include: {
                                patient: {
                                    include: {
                                        user: { select: { name: true } },
                                    },
                                },
                            },
                        },
                    },
                    orderBy: { dueDate: 'asc' },
                    take: 10,
                });

                details = pendingPayments.map((p) => ({
                    id: p.id,
                    label: p.case?.patient?.user?.name || 'Unknown',
                    value: `$${p.amount.toLocaleString()}`,
                    link: `/admin/finance?status=pending&paymentId=${p.id}`,
                }));
                break;

            case 'kpi-failed-payments':
                const failedPayments = await prisma.payment.findMany({
                    where: {
                        status: 'FAILED',
                        createdAt: { gte: startDate, lte: endDate },
                    },
                    include: {
                        case: {
                            include: {
                                patient: {
                                    include: {
                                        user: { select: { name: true } },
                                    },
                                },
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                });

                details = failedPayments.map((p) => ({
                    id: p.id,
                    label: p.case?.patient?.user?.name || 'Unknown',
                    value: `$${p.amount.toLocaleString()}`,
                    link: `/admin/finance?status=failed&paymentId=${p.id}`,
                }));
                break;

            case 'kpi-active-appointments':
                const appointments = await prisma.appointment.findMany({
                    where: {
                        status: { in: ['SCHEDULED', 'CONFIRMED'] },
                        date: { gte: new Date() },
                    },
                    include: {
                        case: {
                            include: {
                                patient: {
                                    include: {
                                        user: { select: { name: true } },
                                    },
                                },
                            },
                        },
                    },
                    orderBy: { date: 'asc' },
                    take: 10,
                });

                details = appointments.map((a) => ({
                    id: a.id,
                    label: a.case?.patient?.user?.name || 'Unknown',
                    value: new Date(a.date).toLocaleDateString(),
                    link: `/admin/appointments?id=${a.id}`,
                }));
                break;

            default:
                return NextResponse.json({ details: [], breakdown: null });
        }

        return NextResponse.json({ details, breakdown });
    } catch (error) {
        console.error('Error fetching KPI details:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

