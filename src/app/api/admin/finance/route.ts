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
        const search = searchParams.get('search');
        const status = searchParams.get('status');

        const where: Prisma.PaymentWhereInput = {};

        if (status && status !== 'all') {
            where.status = status as 'PENDING' | 'SUCCESS' | 'FAILED';
        }

        if (search) {
            where.OR = [
                { id: { contains: search } },
                { label: { contains: search } },
                { case: { patient: { name: { contains: search } } } },
                { case: { patient: { email: { contains: search } } } },
            ];
        }

        const [payments, stats, pendingStats] = await Promise.all([
            prisma.payment.findMany({
                where,
                include: {
                    case: {
                        include: {
                            patient: {
                                select: {
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            prisma.payment.aggregate({
                _sum: {
                    amount: true,
                },
                where: {
                    status: 'SUCCESS',
                },
            }),
            prisma.payment.aggregate({
                _sum: {
                    amount: true,
                },
                where: {
                    status: 'PENDING',
                },
            }),
        ]);

        return NextResponse.json({
            payments,
            stats: {
                totalRevenue: stats._sum.amount || 0,
                pendingAmount: pendingStats._sum.amount || 0,
                completedCount: payments.filter((p) => p.status === 'SUCCESS').length,
            },
        });
    } catch (error) {
        console.error('Error fetching payments:', error);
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
        const { caseId, amount, currency, label, type, description, status } = body;

        if (!caseId || !amount) {
            return NextResponse.json(
                { error: 'Case ID and amount are required' },
                { status: 400 }
            );
        }

        // Verify case exists
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const payment = await prisma.payment.create({
            data: {
                caseId,
                amount: parseFloat(amount),
                currency: currency || 'USD',
                label: label || null,
                type: type || null,
                description: description || null,
                status: status || 'PENDING',
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        return NextResponse.json({ payment }, { status: 201 });
    } catch (error) {
        console.error('Error creating payment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

