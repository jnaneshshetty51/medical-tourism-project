import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        // Get hospital assignments
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: { hospitalId: hospitalUser.hospitalId },
            include: {
                case: {
                    include: {
                        quotes: {
                            where: { hospitalId: hospitalUser.hospitalId },
                        },
                    },
                },
            },
        });

        // Calculate stats
        const totalCases = assignments.length;
        const pendingQuotes = assignments.filter(
            (a) => a.status === 'PENDING' || a.status === 'SUBMITTED'
        ).length;
        const activeCases = assignments.filter((a) => a.status === 'APPROVED').length;
        const completedCases = assignments.filter((a) => a.status === 'COMPLETED').length;

        // Calculate revenue from accepted quotes
        const acceptedQuotes = assignments.flatMap((a) =>
            a.case.quotes.filter((q) => q.status === 'ACCEPTED')
        );
        const totalRevenue = acceptedQuotes.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0);

        return NextResponse.json({
            totalCases,
            pendingQuotes,
            activeCases,
            completedCases,
            totalRevenue,
        });
    } catch (error) {
        console.error('Error fetching hospital stats:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

