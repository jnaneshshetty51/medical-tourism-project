import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { startOfMonth, subMonths, format, parseISO, startOfDay, endOfDay } from 'date-fns';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    const startDate = startDateParam ? startOfDay(parseISO(startDateParam)) : subMonths(new Date(), 6);
    const endDate = endDateParam ? endOfDay(parseISO(endDateParam)) : endOfDay(new Date());

    try {
        const type = searchParams.get('type'); // 'revenue', 'patients', 'treatments', or null (all)

        let revenueData: any[] = [];
        let acquisitionData: any[] = [];
        let countryData: any[] = [];
        let genderData: any[] = [];
        let treatmentData: any[] = [];
        let destinationData: any[] = [];
        let summary: any = {};

        // 1. Revenue Analytics
        if (!type || type === 'revenue') {
            const payments = await prisma.payment.findMany({
                where: {
                    status: 'SUCCESS',
                    createdAt: { gte: startDate, lte: endDate }
                },
                select: { amount: true, createdAt: true }
            });

            const revenueByDate: Record<string, number> = {};
            payments.forEach(p => {
                const date = format(p.createdAt, 'yyyy-MM-dd');
                revenueByDate[date] = (revenueByDate[date] || 0) + p.amount;
            });

            revenueData = Object.entries(revenueByDate).map(([date, amount]) => ({ date, amount }));

            if (!summary.totalRevenue) {
                summary.totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
            }
        }

        // 2. Patient Acquisition
        if (!type || type === 'patients') {
            const patients = await prisma.user.findMany({
                where: {
                    role: 'PATIENT',
                    createdAt: { gte: startDate, lte: endDate }
                },
                select: { createdAt: true, country: true, gender: true }
            });

            const patientsByDate: Record<string, number> = {};
            const patientsByCountry: Record<string, number> = {};
            const patientsByGender: Record<string, number> = {};

            patients.forEach(p => {
                const date = format(p.createdAt, 'yyyy-MM-dd');
                patientsByDate[date] = (patientsByDate[date] || 0) + 1;

                if (p.country) patientsByCountry[p.country] = (patientsByCountry[p.country] || 0) + 1;
                if (p.gender) patientsByGender[p.gender] = (patientsByGender[p.gender] || 0) + 1;
            });

            acquisitionData = Object.entries(patientsByDate).map(([date, count]) => ({ date, count }));
            countryData = Object.entries(patientsByCountry).map(([name, value]) => ({ name, value }));
            genderData = Object.entries(patientsByGender).map(([name, value]) => ({ name, value }));

            summary.totalPatients = patients.length;
        }

        // 3. Treatment Trends
        if (!type || type === 'treatments') {
            const cases = await prisma.case.findMany({
                where: {
                    createdAt: { gte: startDate, lte: endDate }
                },
                select: { treatmentType: true, destinationCity: true }
            });

            const treatmentCounts: Record<string, number> = {};
            const destinationCounts: Record<string, number> = {};

            cases.forEach(c => {
                if (c.treatmentType) treatmentCounts[c.treatmentType] = (treatmentCounts[c.treatmentType] || 0) + 1;
                if (c.destinationCity) destinationCounts[c.destinationCity] = (destinationCounts[c.destinationCity] || 0) + 1;
            });

            treatmentData = Object.entries(treatmentCounts)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 5);

            destinationData = Object.entries(destinationCounts)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 5);

            summary.totalCases = cases.length;
        }

        // If fetching all, ensure summary is complete (might need separate queries if optimization is strict, but for now this is fine)
        if (!type) {
            // Summary is populated by the blocks above
        }

        return NextResponse.json({
            revenueData,
            acquisitionData,
            countryData,
            genderData,
            treatmentData,
            destinationData,
            summary
        });

    } catch (error) {
        console.error('Analytics error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
