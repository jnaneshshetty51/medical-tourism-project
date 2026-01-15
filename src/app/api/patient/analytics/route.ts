import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const range = searchParams.get('range') || '30d';

        // Calculate date range
        const now = new Date();
        let startDate = new Date();
        switch (range) {
            case '7d':
                startDate.setDate(now.getDate() - 7);
                break;
            case '30d':
                startDate.setDate(now.getDate() - 30);
                break;
            case '90d':
                startDate.setDate(now.getDate() - 90);
                break;
            case 'all':
                startDate = new Date(0); // Beginning of time
                break;
            default:
                startDate.setDate(now.getDate() - 30);
        }

        // Fetch all cases for the patient
        const cases = await prisma.case.findMany({
            where: {
                patientId: session.user.id,
            },
            include: {
                quotes: true,
                payments: {
                    where: {
                        status: 'SUCCESS',
                    },
                },
                messages: true,
                files: true,
                appointments: true,
            },
        });

        // Overview metrics
        const overview = {
            totalCases: cases.length,
            activeCases: cases.filter((c) => !['CLOSED', 'COMPLETED'].includes(c.status)).length,
            totalSpent: cases.reduce((sum, c) => {
                return sum + c.payments.reduce((pSum, p) => pSum + p.amount, 0);
            }, 0),
            totalMessages: cases.reduce((sum, c) => sum + c.messages.length, 0),
            totalDocuments: cases.reduce((sum, c) => sum + c.files.length, 0),
            totalAppointments: cases.reduce((sum, c) => sum + c.appointments.length, 0),
        };

        // Case status distribution
        const statusCounts: Record<string, number> = {};
        cases.forEach((c) => {
            statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
        });
        const caseStatusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
            status,
            count,
        }));

        // Treatment types
        const treatmentCounts: Record<string, number> = {};
        cases.forEach((c) => {
            if (c.treatmentType) {
                treatmentCounts[c.treatmentType] = (treatmentCounts[c.treatmentType] || 0) + 1;
            }
        });
        const treatmentTypes = Object.entries(treatmentCounts)
            .map(([type, count]) => ({ type, count }))
            .sort((a, b) => b.count - a.count);

        // Payment history (by month)
        const paymentHistoryMap: Record<string, { amount: number; count: number }> = {};
        cases.forEach((c) => {
            c.payments.forEach((p) => {
                if (p.createdAt >= startDate) {
                    const month = new Date(p.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                    });
                    if (!paymentHistoryMap[month]) {
                        paymentHistoryMap[month] = { amount: 0, count: 0 };
                    }
                    paymentHistoryMap[month].amount += p.amount;
                    paymentHistoryMap[month].count += 1;
                }
            });
        });
        const paymentHistory = Object.entries(paymentHistoryMap)
            .map(([month, data]) => ({ month, ...data }))
            .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

        // Communication activity (by date)
        const communicationMap: Record<string, { messages: number; appointments: number }> = {};
        cases.forEach((c) => {
            c.messages.forEach((m) => {
                if (m.createdAt >= startDate) {
                    const date = new Date(m.createdAt).toISOString().split('T')[0];
                    if (!communicationMap[date]) {
                        communicationMap[date] = { messages: 0, appointments: 0 };
                    }
                    communicationMap[date].messages += 1;
                }
            });
            c.appointments.forEach((a) => {
                if (a.createdAt >= startDate) {
                    const date = new Date(a.createdAt).toISOString().split('T')[0];
                    if (!communicationMap[date]) {
                        communicationMap[date] = { messages: 0, appointments: 0 };
                    }
                    communicationMap[date].appointments += 1;
                }
            });
        });
        const communicationActivity = Object.entries(communicationMap)
            .map(([date, data]) => ({ date, ...data }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        // Document activity (by month)
        const documentMap: Record<string, { uploads: number; downloads: number }> = {};
        cases.forEach((c) => {
            c.files.forEach((f) => {
                if (f.createdAt >= startDate) {
                    const month = new Date(f.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                    });
                    if (!documentMap[month]) {
                        documentMap[month] = { uploads: 0, downloads: 0 };
                    }
                    documentMap[month].uploads += 1;
                }
            });
        });
        const documentActivity = Object.entries(documentMap)
            .map(([month, data]) => ({ month, ...data }))
            .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

        // Monthly trends
        const monthlyTrendsMap: Record<string, { cases: number; payments: number; messages: number }> = {};
        cases.forEach((c) => {
            const month = new Date(c.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
            });
            if (!monthlyTrendsMap[month]) {
                monthlyTrendsMap[month] = { cases: 0, payments: 0, messages: 0 };
            }
            monthlyTrendsMap[month].cases += 1;
            monthlyTrendsMap[month].payments += c.payments.length;
            monthlyTrendsMap[month].messages += c.messages.length;
        });
        const monthlyTrends = Object.entries(monthlyTrendsMap)
            .map(([month, data]) => ({ month, ...data }))
            .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

        return NextResponse.json({
            overview,
            caseStatusDistribution,
            paymentHistory,
            communicationActivity,
            documentActivity,
            treatmentTypes,
            monthlyTrends,
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

