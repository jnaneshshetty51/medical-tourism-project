import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { generateCaseReference } from '@/lib/case-utils';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Parse query parameters for filtering
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const search = searchParams.get('search');

        // Build where clause
        const where: any = {};

        if (status && status !== 'all') {
            where.status = status;
        }

        if (search) {
            where.OR = [
                { id: { contains: search, mode: 'insensitive' } },
                { treatmentType: { contains: search, mode: 'insensitive' } },
                { destinationCity: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Fetch all cases with patient info
        const cases = await prisma.case.findMany({
            where,
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                quotes: true,
                payments: true,
                notes: true,
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate stats
        const stats = {
            totalCases: cases.length,
            newCases: cases.filter((c: any) => c.status === 'NEW').length,
            activeCases: cases.filter((c: any) => !['COMPLETED', 'CLOSED'].includes(c.status)).length,
            completedCases: cases.filter((c: any) => c.status === 'COMPLETED').length,
        };

        return NextResponse.json({ cases, stats });
    } catch (error) {
        console.error('Error fetching admin cases:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { patientId, treatmentType, destinationCity, medicalInfo, status } = body;

        const newCase = await prisma.case.create({
            data: {
                patientId,
                treatmentType,
                destinationCity,
                medicalInfo: medicalInfo ? JSON.stringify(medicalInfo) : null,
                status: status || 'NEW',
                referenceNumber: generateCaseReference(),
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return NextResponse.json({ case: newCase }, { status: 201 });
    } catch (error) {
        console.error('Error creating case:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
