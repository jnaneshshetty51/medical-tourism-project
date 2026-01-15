import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * Get installment schedule for a payment
 */
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const paymentId = searchParams.get('paymentId');
        const caseId = searchParams.get('caseId');

        if (!paymentId && !caseId) {
            return NextResponse.json(
                { error: 'paymentId or caseId is required' },
                { status: 400 }
            );
        }

        let payments;

        if (caseId) {
            // Get all payments for the case
            payments = await prisma.payment.findMany({
                where: {
                    caseId,
                    case: {
                        patientId: session.user.id,
                    },
                },
                orderBy: { createdAt: 'asc' },
            });
        } else {
            // Get related payments (same case, same type if installment)
            const payment = await prisma.payment.findUnique({
                where: { id: paymentId! },
                include: { case: true },
            });

            if (!payment) {
                return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
            }

            if (payment.case.patientId !== session.user.id) {
                return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
            }

            // Get all installment payments for this case
            payments = await prisma.payment.findMany({
                where: {
                    caseId: payment.caseId,
                    type: { in: ['booking_advance', 'installment'] },
                },
                orderBy: { createdAt: 'asc' },
            });
        }

        // Calculate installment schedule
        const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
        const paidAmount = payments
            .filter((p) => p.status === 'SUCCESS')
            .reduce((sum, p) => sum + p.amount, 0);
        const pendingAmount = totalAmount - paidAmount;
        const completedInstallments = payments.filter((p) => p.status === 'SUCCESS').length;
        const totalInstallments = payments.length;

        return NextResponse.json({
            installments: payments.map((payment, index) => ({
                id: payment.id,
                installmentNumber: index + 1,
                amount: payment.amount,
                currency: payment.currency,
                status: payment.status,
                dueDate: payment.createdAt,
                label: payment.label,
                description: payment.description,
                canPay: payment.status === 'PENDING' && index === completedInstallments,
            })),
            summary: {
                totalAmount,
                paidAmount,
                pendingAmount,
                completedInstallments,
                totalInstallments,
                progress: totalInstallments > 0 ? (completedInstallments / totalInstallments) * 100 : 0,
            },
        });
    } catch (error: any) {
        console.error('Error fetching installments:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * Create installment payment schedule manually
 */
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { caseId, totalAmount, currency = 'USD', installmentCount = 3, description } = body;

        if (!caseId || !totalAmount || !installmentCount) {
            return NextResponse.json(
                { error: 'caseId, totalAmount, and installmentCount are required' },
                { status: 400 }
            );
        }

        // Verify case ownership
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
        });

        if (!caseRecord || caseRecord.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Calculate installment amount
        const installmentAmount = Number((totalAmount / installmentCount).toFixed(2));
        const remainder = totalAmount - (installmentAmount * installmentCount);

        // Create installment payments
        const installments = [];
        for (let i = 1; i <= installmentCount; i++) {
            const amount = i === installmentCount 
                ? installmentAmount + remainder // Last payment gets remainder
                : installmentAmount;

            const installment = await prisma.payment.create({
                data: {
                    caseId,
                    amount,
                    currency,
                    label: `Installment ${i} of ${installmentCount}`,
                    type: i === 1 ? 'booking_advance' : 'installment',
                    description: description || `Payment installment ${i}/${installmentCount}`,
                    status: 'PENDING',
                },
            });

            installments.push(installment);
        }

        return NextResponse.json({
            success: true,
            installments,
            message: `${installmentCount} installment payments created`,
        });
    } catch (error: any) {
        console.error('Error creating installments:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

