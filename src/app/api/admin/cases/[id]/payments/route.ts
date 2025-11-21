import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const body = await request.json();
        const { amount, currency, label, type, description } = body;

        const payment = await prisma.payment.create({
            data: {
                caseId,
                amount: parseFloat(amount),
                currency: currency || 'USD',
                label,
                type,
                description,
                status: 'PENDING',
            },
        });

        return NextResponse.json({ payment });
    } catch (error) {
        console.error('Error creating payment request:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { paymentId, status } = body;

        const payment = await prisma.payment.update({
            where: { id: paymentId },
            data: { status },
        });

        return NextResponse.json({ payment });
    } catch (error) {
        console.error('Error updating payment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
