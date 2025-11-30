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
        const format = searchParams.get('format') || 'csv';
        const status = searchParams.get('status');
        const sortBy = searchParams.get('sortBy') || 'date';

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
            default:
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
        }

        let data: any[] = [];

        // Fetch data based on KPI type
        switch (kpiId) {
            case 'kpi-new-cases':
                const cases = await prisma.case.findMany({
                    where: {
                        createdAt: { gte: startDate, lte: endDate },
                        ...(status && { status }),
                    },
                    include: {
                        patient: {
                            include: {
                                user: { select: { name: true, email: true } },
                            },
                        },
                    },
                    orderBy: sortBy === 'date' ? { createdAt: 'desc' } : { treatmentType: 'asc' },
                });

                data = cases.map((c) => ({
                    'Case ID': c.id,
                    'Patient Name': c.patient?.user?.name || 'Unknown',
                    'Patient Email': c.patient?.user?.email || 'N/A',
                    'Treatment Type': c.treatmentType || 'N/A',
                    'Destination': c.destinationCity || 'N/A',
                    'Status': c.status,
                    'Created At': new Date(c.createdAt).toLocaleString(),
                }));
                break;

            case 'kpi-active-cases':
                const activeCases = await prisma.case.findMany({
                    where: {
                        status: { in: ['NEW', 'QUOTE_SHARED', 'IN_PROGRESS'] },
                        ...(status && { status }),
                    },
                    include: {
                        patient: {
                            include: {
                                user: { select: { name: true, email: true } },
                            },
                        },
                    },
                    orderBy: sortBy === 'date' ? { updatedAt: 'desc' } : { treatmentType: 'asc' },
                });

                data = activeCases.map((c) => ({
                    'Case ID': c.id,
                    'Patient Name': c.patient?.user?.name || 'Unknown',
                    'Patient Email': c.patient?.user?.email || 'N/A',
                    'Treatment Type': c.treatmentType || 'N/A',
                    'Status': c.status,
                    'Updated At': new Date(c.updatedAt).toLocaleString(),
                }));
                break;

            case 'kpi-total-patients':
                const patients = await prisma.user.findMany({
                    where: {
                        role: 'PATIENT',
                        createdAt: { gte: startDate, lte: endDate },
                    },
                    orderBy: sortBy === 'date' ? { createdAt: 'desc' } : { name: 'asc' },
                });

                data = patients.map((p) => ({
                    'Patient ID': p.id,
                    'Name': p.name || 'Unknown',
                    'Email': p.email || 'N/A',
                    'Phone': p.phone || 'N/A',
                    'Country': p.country || 'N/A',
                    'City': p.city || 'N/A',
                    'Created At': new Date(p.createdAt).toLocaleString(),
                }));
                break;

            case 'kpi-revenue':
            case 'kpi-pending-payments':
            case 'kpi-failed-payments':
                const paymentStatus =
                    kpiId === 'kpi-pending-payments'
                        ? 'PENDING'
                        : kpiId === 'kpi-failed-payments'
                        ? 'FAILED'
                        : 'SUCCESS';

                const payments = await prisma.payment.findMany({
                    where: {
                        status: paymentStatus,
                        ...(kpiId === 'kpi-revenue' && { createdAt: { gte: startDate, lte: endDate } }),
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
                    orderBy:
                        sortBy === 'amount'
                            ? { amount: 'desc' }
                            : sortBy === 'date'
                            ? { createdAt: 'desc' }
                            : { createdAt: 'desc' },
                });

                data = payments.map((p) => ({
                    'Payment ID': p.id,
                    'Patient Name': p.case?.patient?.user?.name || 'Unknown',
                    'Amount': p.amount,
                    'Currency': p.currency || 'USD',
                    'Status': p.status,
                    'Method': p.method || 'N/A',
                    'Due Date': p.dueDate ? new Date(p.dueDate).toLocaleDateString() : 'N/A',
                    'Created At': new Date(p.createdAt).toLocaleString(),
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
                    orderBy: sortBy === 'date' ? { date: 'asc' } : { title: 'asc' },
                });

                data = appointments.map((a) => ({
                    'Appointment ID': a.id,
                    'Patient Name': a.case?.patient?.user?.name || 'Unknown',
                    'Title': a.title,
                    'Date': new Date(a.date).toLocaleString(),
                    'Duration': `${a.duration} min`,
                    'Type': a.type,
                    'Status': a.status,
                }));
                break;

            default:
                return NextResponse.json({ error: 'Invalid KPI ID' }, { status: 400 });
        }

        if (format === 'json') {
            return NextResponse.json(data, {
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Disposition': `attachment; filename="${kpiId}-${new Date().toISOString().split('T')[0]}.json"`,
                },
            });
        } else {
            // CSV format
            if (data.length === 0) {
                return NextResponse.json({ error: 'No data to export' }, { status: 400 });
            }

            const headers = Object.keys(data[0]);
            const csvRows = [
                headers.join(','),
                ...data.map((row) =>
                    headers
                        .map((header) => {
                            const value = row[header];
                            return `"${String(value).replace(/"/g, '""')}"`;
                        })
                        .join(',')
                ),
            ];

            const csvContent = csvRows.join('\n');

            return new NextResponse(csvContent, {
                headers: {
                    'Content-Type': 'text/csv',
                    'Content-Disposition': `attachment; filename="${kpiId}-${new Date().toISOString().split('T')[0]}.csv"`,
                },
            });
        }
    } catch (error) {
        console.error('Error exporting KPI details:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

