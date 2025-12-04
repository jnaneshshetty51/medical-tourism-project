import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET audit log for hospital
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            select: { hospitalId: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const action = searchParams.get('action');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const limit = parseInt(searchParams.get('limit') || '100');
        const offset = parseInt(searchParams.get('offset') || '0');

        // Get hospital's cases
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: { hospitalId: hospitalUser.hospitalId },
            select: { caseId: true },
        });

        const caseIds = assignments.map(a => a.caseId);

        const where: any = {
            caseId: { in: caseIds },
        };

        if (action) {
            where.action = { contains: action };
        }

        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = new Date(startDate);
            if (endDate) where.createdAt.lte = new Date(endDate);
        }

        const [logs, total] = await Promise.all([
            prisma.caseHistory.findMany({
                where,
                include: {
                    performedByUser: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true,
                        },
                    },
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset,
            }),
            prisma.caseHistory.count({ where }),
        ]);

        return NextResponse.json({
            logs,
            total,
            hasMore: offset + logs.length < total,
        });
    } catch (error) {
        console.error('Error fetching audit log:', error);
        return NextResponse.json(
            { error: 'Failed to fetch audit log' },
            { status: 500 }
        );
    }
}

