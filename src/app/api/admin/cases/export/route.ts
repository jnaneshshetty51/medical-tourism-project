import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const search = searchParams.get('search');
        const assignedToId = searchParams.get('assignedTo');

        const where: Prisma.CaseWhereInput = {};

        if (status && status !== 'all') {
            where.status = status;
        }

        if (assignedToId && assignedToId !== 'all') {
            where.assignedToId = assignedToId;
        }

        if (search) {
            where.OR = [
                { id: { contains: search } },
                { treatmentType: { contains: search } },
                { destinationCity: { contains: search } },
                {
                    patient: {
                        OR: [
                            { name: { contains: search } },
                            { email: { contains: search } },
                        ],
                    },
                },
            ];
        }

        const cases = await prisma.case.findMany({
            where,
            include: {
                patient: {
                    select: { name: true, email: true },
                },
                assignedTo: {
                    select: { name: true },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Generate CSV
        const headers = ['Case ID', 'Patient Name', 'Patient Email', 'Treatment', 'City', 'Status', 'Assigned To', 'Created At'];
        const rows = cases.map(c => [
            c.id,
            c.patient.name || '',
            c.patient.email || '',
            c.treatmentType || '',
            c.destinationCity || '',
            c.status,
            c.assignedTo?.name || 'Unassigned',
            new Date(c.createdAt).toISOString().split('T')[0]
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        return new NextResponse(csvContent, {
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="cases-export-${new Date().toISOString().split('T')[0]}.csv"`,
            },
        });
    } catch (error) {
        console.error('Error exporting cases:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
