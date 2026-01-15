import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

interface ScheduledReport {
    id: string;
    name: string;
    reportType: string;
    format: string;
    frequency: string;
    email: string;
    isActive: boolean;
    lastRun?: Date;
    nextRun?: Date;
    createdAt: Date;
}

/**
 * GET - Get all scheduled reports for hospital
 */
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

        // For now, we'll store scheduled reports in a JSON field or separate table
        // This is a simplified implementation - in production, you'd want a proper ScheduledReport model
        const reports: ScheduledReport[] = []; // Placeholder - would fetch from database

        return NextResponse.json({ reports });
    } catch (error) {
        console.error('Error fetching scheduled reports:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * POST - Create a new scheduled report
 */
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

        // In a real implementation, you'd save this to a database
        // For now, we'll return a success response
        const report: ScheduledReport = {
            id: `report-${Date.now()}`,
            name,
            reportType,
            format,
            frequency,
            email,
            isActive: true,
            nextRun,
            createdAt: new Date(),
        };

        // TODO: Save to database (would need a ScheduledReport model)
        // await prisma.scheduledReport.create({ data: { ...report, hospitalId: hospitalUser.hospitalId } });

        return NextResponse.json({ report }, { status: 201 });
    } catch (error) {
        console.error('Error creating scheduled report:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * DELETE - Delete a scheduled report
 */
export async function DELETE(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const reportId = searchParams.get('id');

        if (!reportId) {
            return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
        }

        // TODO: Delete from database
        // await prisma.scheduledReport.delete({ where: { id: reportId } });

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

