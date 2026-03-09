import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import crypto from 'crypto';
import { sendEmail } from '@/lib/email';
import { checkRateLimit, getRateLimitKey, rateLimitExceededResponse } from '@/lib/rateLimit';

export async function POST(req: Request) {
    // Rate limit: 10 requests per IP per 60 seconds
    const rateLimitKey = getRateLimitKey(req, 'payment:verify');
    const rateLimit = checkRateLimit(rateLimitKey, { limit: 10, windowSeconds: 60 });
    if (!rateLimit.allowed) {
        return rateLimitExceededResponse(rateLimit.resetAt);
    }

    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !paymentId) {
            return NextResponse.json(
                { error: 'Missing required payment verification data' },
                { status: 400 }
            );
        }

        // Verify signature
        const generatedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
            .update(razorpay_order_id + '|' + razorpay_payment_id)
            .digest('hex');

        if (generatedSignature !== razorpay_signature) {
            return NextResponse.json(
                { error: 'Invalid payment signature' },
                { status: 400 }
            );
        }

        // Fetch payment
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                case: {
                    include: {
                        patient: {
                            select: { name: true, email: true },
                        },
                    },
                },
                invoice: true,
            },
        });

        if (!payment) {
            return NextResponse.json(
                { error: 'Payment not found' },
                { status: 404 }
            );
        }

        if (payment.case.patientId !== session.user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        // Check if payment is already processed (prevent duplicate processing)
        if (payment.status === 'SUCCESS') {
            return NextResponse.json({
                success: true,
                payment,
                invoice: payment.invoice,
                message: 'Payment already verified',
            });
        }

        // Verify payment with Razorpay API (additional server-side verification)
        try {
            const { razorpay } = await import('@/lib/razorpay');
            const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

            if (razorpayPayment.status !== 'captured') {
                // Payment exists but not captured - update to failed
                await prisma.payment.update({
                    where: { id: paymentId },
                    data: {
                        status: 'FAILED',
                        gatewayId: razorpay_payment_id,
                    },
                });

                return NextResponse.json(
                    { error: 'Payment not captured by Razorpay', status: razorpayPayment.status },
                    { status: 400 }
                );
            }
        } catch (verifyError: any) {
            console.error('Error verifying payment with Razorpay API:', verifyError);
            // Continue with client-side verification if API verification fails
            // This is a fallback for network issues
        }

        // Get the original payment amount and check if this is a partial payment
        const originalAmount = payment.amount;
        let paidAmount = originalAmount;
        let isPartialPayment = false;
        let remainingAmount = 0;

        // Try to fetch actual paid amount from Razorpay
        try {
            const { razorpay } = await import('@/lib/razorpay');
            const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);
            paidAmount = Number(razorpayPayment.amount) / 100; // Convert from paise to currency unit

            // Check if this is a partial payment (with small tolerance for rounding)
            isPartialPayment = paidAmount < (originalAmount - 0.01);
            remainingAmount = Math.max(0, originalAmount - paidAmount);
        } catch (error) {
            console.error('Error fetching Razorpay payment details:', error);
            // Fallback: assume full payment if we can't fetch details
            paidAmount = originalAmount;
        }

        // Update payment status
        let updatedPayment;
        if (isPartialPayment && remainingAmount > 0) {
            // Mark original payment as partially paid and create new payment for remaining balance
            updatedPayment = await prisma.payment.update({
                where: { id: paymentId },
                data: {
                    status: 'SUCCESS',
                    gatewayId: razorpay_payment_id,
                    amount: paidAmount, // Update to actual paid amount
                    description: `${payment.description || payment.label || 'Payment'} - Partial payment of ${paidAmount.toFixed(2)}`,
                },
                include: {
                    invoice: true,
                    case: {
                        select: { id: true },
                    },
                },
            });

            // Create new payment record for remaining balance
            await prisma.payment.create({
                data: {
                    caseId: payment.caseId,
                    amount: remainingAmount,
                    currency: payment.currency,
                    label: `${payment.label || 'Payment'} - Remaining Balance`,
                    type: payment.type,
                    description: `Remaining balance from payment ${payment.id.slice(0, 8)}`,
                    status: 'PENDING',
                },
            });

            // Log in case history
            await prisma.caseHistory.create({
                data: {
                    caseId: payment.caseId,
                    action: 'PARTIAL_PAYMENT_RECEIVED',
                    details: `Partial payment of ${paidAmount.toFixed(2)} received. Remaining balance: ${remainingAmount.toFixed(2)}`,
                    performedBy: 'SYSTEM',
                },
            });
        } else {
            // Full payment
            updatedPayment = await prisma.payment.update({
                where: { id: paymentId },
                data: {
                    status: 'SUCCESS',
                    gatewayId: razorpay_payment_id,
                },
                include: {
                    invoice: true,
                },
            });
        }

        // Generate invoice if it doesn't exist
        let invoice = updatedPayment.invoice;
        if (!invoice) {
            const invoiceNumber = `INV-${Date.now()}-${paymentId.slice(0, 8).toUpperCase()}`;

            // Generate invoice PDF (simplified - in production, use a proper PDF library)
            const invoiceUrl = `/api/patient/payments/${paymentId}/invoice`;

            invoice = await prisma.invoice.create({
                data: {
                    paymentId: payment.id,
                    invoiceNumber,
                    url: invoiceUrl,
                },
            });
        }

        // Send payment confirmation email
        try {
            const user = payment.case.patient;
            const finalPaidAmount = isPartialPayment ? paidAmount : (updatedPayment.amount || payment.amount);
            const emailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Payment Confirmed! ✅</h1>
                        </div>
                        <div class="content">
                            <p>Dear ${user.name},</p>
                            <p>Your payment has been successfully processed.</p>
                            <div class="info-box">
                                <p><strong>Payment Details:</strong></p>
                                <p>Amount Paid: ${payment.currency} ${finalPaidAmount.toFixed(2)}</p>
                                ${isPartialPayment ? `<p><strong>Remaining Balance: ${payment.currency} ${remainingAmount.toFixed(2)}</strong></p>` : ''}
                                <p>Payment ID: ${payment.id.slice(0, 8)}</p>
                                <p>Transaction ID: ${razorpay_payment_id}</p>
                                <p>Date: ${new Date().toLocaleDateString()}</p>
                                <p>Description: ${payment.label || payment.description || 'Treatment Payment'}</p>
                            </div>
                            ${isPartialPayment ? `<p style="background: #fef3c7; padding: 1rem; border-radius: 8px; margin: 1rem 0; color: #92400e;"><strong>Note:</strong> This was a partial payment. A new payment request for the remaining balance of ${payment.currency} ${remainingAmount.toFixed(2)} has been created in your account.</p>` : ''}
                            <p style="text-align: center;">
                                <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/patient/payments/${paymentId}/invoice" class="button">Download Invoice</a>
                            </p>
                            <p>Thank you for your payment. Your case manager will be in touch with next steps.</p>
                            <p>Best regards,<br>The AstraVeda Global Care Team</p>
                        </div>
                        <div class="footer">
                            <p>This is an automated email. Please do not reply directly to this message.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            await sendEmail(
                user.email || '',
                `Payment Confirmed - ${payment.currency} ${finalPaidAmount.toFixed(2)}${isPartialPayment ? ` (Partial)` : ''}`,
                emailHtml
            );
        } catch (emailError) {
            console.error('Error sending payment confirmation email:', emailError);
            // Don't fail the payment if email fails
        }

        return NextResponse.json({
            success: true,
            payment: updatedPayment,
            invoice,
        });
    } catch (error: any) {
        console.error('Error verifying payment:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

