import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { reason } = body;

        // Fetch case and verify ownership
        const caseRecord = await prisma.case.findUnique({
            where: { id },
            include: {
                payments: {
                    where: {
                        status: 'SUCCESS', // Only care about successful payments for refunds
                    },
                },
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        if (caseRecord.status === 'CANCELLED_BY_PATIENT') {
            return NextResponse.json({ error: 'Case is already cancelled' }, { status: 400 });
        }

        // Transaction to update case and create pending refunds
        await prisma.$transaction(async (tx) => {
            // 1. Update case status
            await tx.case.update({
                where: { id },
                data: {
                    status: 'CANCELLED_BY_PATIENT',
                    internalNotes: caseRecord.internalNotes
                        ? `${caseRecord.internalNotes}\n[${new Date().toISOString()}] Cancelled by patient. Reason: ${reason}`
                        : `[${new Date().toISOString()}] Cancelled by patient. Reason: ${reason}`,
                },
            });

            // 2. Log history
            await tx.caseHistory.create({
                data: {
                    caseId: id,
                    action: 'STATUS_CHANGE',
                    details: `Case cancelled by patient. Reason: ${reason}`,
                    performedBy: session.user.id,
                },
            });

            // 3. Create Refund requests for eligible payments
            // Any successful payment is potentially refundable upon cancellation
            if (caseRecord.payments.length > 0) {
                for (const payment of caseRecord.payments) {
                    // Check if a refund already exists (skip if so to avoid duplicates)
                    const existingRefund = await tx.refund.findFirst({
                        where: { paymentId: payment.id },
                    });

                    if (!existingRefund) {
                        await tx.refund.create({
                            data: {
                                paymentId: payment.id,
                                amount: payment.amount, // Request full amount by default, admin can adjust
                                reason: 'Automatic refund request due to case cancellation',
                                status: 'PENDING',
                                refundType: 'FULL',
                                requestedBy: session.user.id,
                                notes: `Cancellation Reason: ${reason}`,
                            },
                        });
                    }
                }
            }
        });

        return NextResponse.json({ success: true, message: 'Case cancelled and refund requests submitted.' });
    } catch (error) {
        console.error('Error cancelling case:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
