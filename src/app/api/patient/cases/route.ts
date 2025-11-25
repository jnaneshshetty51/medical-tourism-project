import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch cases for the logged-in patient
        const cases = await prisma.case.findMany({
            where: {
                patientId: session.user.id,
            },
            include: {
                patient: true,
                quotes: true,
                payments: true,
                notes: true,
                files: true,
                history: {
                    orderBy: { createdAt: 'asc' },
                    take: 20,
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate stats
        const stats = {
            totalCases: cases.length,
            activeCases: cases.filter((c: any) => !['COMPLETED', 'CLOSED'].includes(c.status)).length,
            quotesReceived: cases.reduce((sum: number, c: any) => sum + c.quotes.length, 0),
            pendingPayments: cases.filter((c: any) => c.status === 'PAYMENT_PENDING').length,
        };

        return NextResponse.json({ cases, stats });
    } catch (error) {
        console.error('Error fetching patient cases:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
