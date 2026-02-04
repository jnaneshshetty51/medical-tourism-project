import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// ScheduledReport interface is now inferred from Prisma or mapped locally in the function

// Helper to determine status from DB status
const getIsActive = (status: string) => status === 'ACTIVE';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const dbReports = await prisma.scheduledReport.findMany({
            where: {
                hospitalId: hospitalUser.hospitalId
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const reports = dbReports.map(report => ({
            id: report.id,
            name: report.name,
            reportType: report.reportType,
            format: report.format,
            frequency: report.frequency,
            email: report.recipients ? JSON.parse(report.recipients)[0] : '', // Legacy support for single email in frontend
            isActive: report.status === 'ACTIVE',
            lastRun: report.lastRunAt,
            nextRun: report.nextRunAt,
            createdAt: report.createdAt
        }));

        return NextResponse.json({ reports });
    } catch (error) {
        console.error('Error fetching scheduled reports:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const body = await req.json();
        const { name, reportType, format, frequency, email, startDate, endDate } = body;

        if (!name || !reportType || !format || !frequency || !email) {
            return NextResponse.json(
                { error: 'Missing required fields: name, reportType, format, frequency, email' },
                { status: 400 }
            );
        }

        // Calculate next run date based on frequency
        const nextRun = calculateNextRun(frequency);

        // Format date range filter if provided
        let filters = null;
        if (startDate || endDate) {
            filters = JSON.stringify({ startDate, endDate });
        }

        const report = await prisma.scheduledReport.create({
            data: {
                hospitalId: hospitalUser.hospitalId,
                name,
                reportType,
                format,
                frequency,
                recipients: JSON.stringify([email]), // Store as array
                status: 'ACTIVE',
                nextRunAt: nextRun,
                filters
            }
        });

        // Map back to frontend format
        const mappedReport = {
            id: report.id,
            name: report.name,
            reportType: report.reportType,
            format: report.format,
            frequency: report.frequency,
            email: email,
            isActive: true,
            nextRun: report.nextRunAt,
            createdAt: report.createdAt,
        };

        return NextResponse.json({ report: mappedReport }, { status: 201 });
    } catch (error) {
        console.error('Error creating scheduled report:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership to ensure ownership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const reportId = searchParams.get('id');

        if (!reportId) {
            return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
        }

        // Delete with ownership check implicitly via where clause if we wanted to be strict, 
        // but for now we'll just check if the report belongs to the hospital first or catch the error if not found.
        // Better to use deleteMany with hospitalId to ensure security.

        const result = await prisma.scheduledReport.deleteMany({
            where: {
                id: reportId,
                hospitalId: hospitalUser.hospitalId
            }
        });

        if (result.count === 0) {
            return NextResponse.json({ error: 'Report not found or access denied' }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting scheduled report:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

function calculateNextRun(frequency: string): Date {
    const now = new Date();
    switch (frequency) {
        case 'daily':
            return new Date(now.getTime() + 24 * 60 * 60 * 1000);
        case 'weekly':
            return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        case 'monthly':
            return new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
        default:
            return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }
}

