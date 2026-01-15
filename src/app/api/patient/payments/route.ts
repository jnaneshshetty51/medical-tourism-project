import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');
        const type = searchParams.get('type');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const where: any = {
            case: { patientId: session.user?.id },
        };

        if (status) {
            where.status = status;
        }

        if (type) {
            where.type = type;
        }

        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) {
                where.createdAt.gte = new Date(startDate);
            }
            if (endDate) {
                where.createdAt.lte = new Date(endDate);
            }
        }

        const payments = await prisma.payment.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        status: true,
                    },
                },
                invoice: true,
                refunds: {
                    where: {
                        status: {
                            in: ['PENDING', 'PROCESSED'],
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Calculate summary statistics
        const totalPaid = payments
            .filter((p) => p.status === 'SUCCESS')
            .reduce((sum, p) => sum + p.amount, 0);

        const pendingAmount = payments
            .filter((p) => p.status === 'PENDING')
            .reduce((sum, p) => sum + p.amount, 0);

        // Calculate total due from accepted quotes
        const acceptedQuotes = await prisma.quote.findMany({
            where: {
                case: { patientId: session.user?.id },
                status: 'ACCEPTED'
            }
        });

        const totalDue = acceptedQuotes.reduce((sum, q) => sum + (q.costMin || q.costMax || 0), 0);
        const remainingBalance = Math.max(0, totalDue - totalPaid);

        return NextResponse.json({
            payments,
            summary: {
                total: payments.length,
                totalPaid,
                totalDue,
                remainingBalance,
                pendingAmount,
                successful: payments.filter((p) => p.status === 'SUCCESS').length,
                pending: payments.filter((p) => p.status === 'PENDING').length,
                failed: payments.filter((p) => p.status === 'FAILED').length,
            },
        });
    } catch (error) {
        console.error('Error fetching payments:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
