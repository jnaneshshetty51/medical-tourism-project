import { Router, Response } from 'express';
import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { AuthenticatedRequest } from '../../middleware/auth';
import { prisma, createNotification, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// Initialize Razorpay client
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'test_key_id',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_key_secret',
});

/**
 * Trigger webhook for external integrations
 */
async function triggerWebhook(event: string, payload: any) {
    try {
        // Find all active endpoints subscribed to this event
        const endpoints = await prisma.webhookEndpoint.findMany({
            where: { isActive: true },
        });

        const matchingEndpoints = endpoints.filter((ep) => {
            try {
                const events = JSON.parse(ep.events);
                return events.includes(event) || events.includes('*');
            } catch {
                return false;
            }
        });

        for (const endpoint of matchingEndpoints) {
            try {
                const axios = await import('axios');
                const signature = endpoint.secret
                    ? crypto
                          .createHmac('sha256', endpoint.secret)
                          .update(JSON.stringify(payload))
                          .digest('hex')
                    : undefined;

                await axios.default.post(
                    endpoint.url,
                    {
                        event,
                        timestamp: new Date().toISOString(),
                        data: payload,
                    },
                    {
                        headers: {
                            'X-Webhook-Signature': signature,
                            'Content-Type': 'application/json',
                        },
                        timeout: 5000,
                    }
                );

                console.log(`Webhook sent to ${endpoint.url} for event ${event}`);
            } catch (error) {
                console.error(`Failed to send webhook to ${endpoint.url}:`, error);
            }
        }
    } catch (error) {
        console.error('Error triggering webhooks:', error);
    }
}

/**
 * POST /api/webhooks/razorpay
 * Handle Razorpay webhook events
 */
router.post('/razorpay', express.raw({ type: 'application/json' }), async (req: AuthenticatedRequest, res: Response) => {
    try {
        // Get raw body for signature verification
        const body = req.body.toString();
        const signature = req.headers['x-razorpay-signature'] as string;

        if (!signature) {
            return res.status(400).json({
                error: 'Missing signature',
            });
        }

        // Verify webhook signature
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(body)
            .digest('hex');

        if (signature !== expectedSignature) {
            console.error('Invalid webhook signature');
            return res.status(401).json({
                error: 'Invalid signature',
            });
        }

        const event = JSON.parse(body);
        const { event: eventType, payload } = event;

        console.log('Razorpay webhook received:', eventType);

        // Handle different event types
        switch (eventType) {
            case 'payment.captured':
                await handlePaymentCaptured(payload.payment.entity);
                break;

            case 'payment.failed':
                await handlePaymentFailed(payload.payment.entity);
                break;

            case 'order.paid':
                await handleOrderPaid(payload.order.entity);
                break;

            case 'refund.created':
                await handleRefundCreated(payload.refund.entity);
                break;

            case 'refund.processed':
                await handleRefundProcessed(payload.refund.entity);
                break;

            default:
                console.log('Unhandled webhook event:', eventType);
        }

        res.json({ received: true });
    } catch (error: any) {
        console.error('Error processing Razorpay webhook:', error);
        res.status(500).json({
            error: 'Internal server error',
        });
    }
});

async function handlePaymentCaptured(paymentEntity: any) {
    try {
        const razorpayPaymentId = paymentEntity.id;
        const razorpayOrderId = paymentEntity.order_id;

        // Find payment by gateway order ID
        const payment = await prisma.payment.findFirst({
            where: {
                OR: [{ gatewayId: razorpayOrderId }, { gatewayId: razorpayPaymentId }],
            },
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
            console.error('Payment not found for Razorpay payment:', razorpayPaymentId);
            return;
        }

        // Skip if already processed
        if (payment.status === 'SUCCESS') {
            return;
        }

        // Get actual paid amount from Razorpay
        const paidAmount = paymentEntity.amount / 100; // Convert from paise to currency unit
        const originalAmount = payment.amount;

        // Check if this is a partial payment (with small tolerance for rounding)
        const isPartialPayment = paidAmount < originalAmount - 0.01;
        const remainingAmount = Math.max(0, originalAmount - paidAmount);

        // Update payment status
        let updatedPayment;
        if (isPartialPayment && remainingAmount > 0) {
            // Mark original payment as partially paid and create new payment for remaining balance
            updatedPayment = await prisma.payment.update({
                where: { id: payment.id },
                data: {
                    status: 'SUCCESS',
                    gatewayId: razorpayPaymentId,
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
                where: { id: payment.id },
                data: {
                    status: 'SUCCESS',
                    gatewayId: razorpayPaymentId,
                },
                include: {
                    invoice: true,
                },
            });
        }

        // Generate invoice if it doesn't exist
        let invoice = updatedPayment.invoice;
        if (!invoice) {
            const invoiceNumber = `INV-${Date.now()}-${payment.id.slice(0, 8).toUpperCase()}`;
            invoice = await prisma.invoice.create({
                data: {
                    paymentId: payment.id,
                    invoiceNumber,
                    url: `/api/patient/payments/${payment.id}/invoice`,
                },
            });
        }

        // Create in-app notification for patient
        try {
            const finalPaidAmount = isPartialPayment
                ? paidAmount
                : updatedPayment.amount || payment.amount;
            await createNotification({
                userId: payment.case.patientId,
                type: 'PAYMENT',
                title: '✅ Payment Confirmed',
                message: `Your payment of ${payment.currency} ${finalPaidAmount.toFixed(2)}${isPartialPayment ? ` (partial payment, remaining balance: ${payment.currency} ${remainingAmount.toFixed(2)})` : ''} has been successfully processed. ${payment.label || payment.description || 'Treatment payment'}`,
                link: `/patient/payments?paymentId=${payment.id}`,
                priority: 'HIGH',
                category: 'PAYMENT',
                metadata: {
                    paymentId: payment.id,
                    amount: finalPaidAmount,
                    currency: payment.currency,
                    isPartial: isPartialPayment,
                    remainingAmount: isPartialPayment ? remainingAmount : null,
                },
            });
        } catch (notifError) {
            console.error('Error creating payment notification:', notifError);
        }

        // Send payment confirmation email
        try {
            const user = payment.case.patient;
            const finalPaidAmount = isPartialPayment
                ? paidAmount
                : updatedPayment.amount || payment.amount;
            if (user?.email) {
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
                                    <p>Amount Paid: ${payment.currency} ${paidAmount.toFixed(2)}</p>
                                    ${isPartialPayment ? `<p><strong>Remaining Balance: ${payment.currency} ${remainingAmount.toFixed(2)}</strong></p>` : ''}
                                    <p>Payment ID: ${payment.id.slice(0, 8)}</p>
                                    <p>Transaction ID: ${razorpayPaymentId}</p>
                                    <p>Date: ${new Date().toLocaleDateString()}</p>
                                    <p>Description: ${payment.label || payment.description || 'Treatment Payment'}</p>
                                </div>
                                ${isPartialPayment ? `<p style="background: #fef3c7; padding: 1rem; border-radius: 8px; margin: 1rem 0; color: #92400e;"><strong>Note:</strong> This was a partial payment. A new payment request for the remaining balance of ${payment.currency} ${remainingAmount.toFixed(2)} has been created in your account.</p>` : ''}
                                <p style="text-align: center;">
                                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/patient/payments/${payment.id}/invoice" class="button">Download Invoice</a>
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

                await sendEmail({
                    to: user.email,
                    subject: `Payment Confirmed - ${payment.currency} ${finalPaidAmount.toFixed(2)}${isPartialPayment ? ' (Partial)' : ''}`,
                    html: emailHtml,
                });
            }
        } catch (emailError) {
            console.error('Error sending payment confirmation email:', emailError);
        }

        // Trigger webhook for external integrations
        await triggerWebhook('payment.success', {
            paymentId: payment.id,
            amount: payment.amount,
            currency: payment.currency,
            razorpayPaymentId,
        });

        console.log('Payment captured and processed:', payment.id);
    } catch (error) {
        console.error('Error handling payment captured:', error);
        throw error;
    }
}

async function handlePaymentFailed(paymentEntity: any) {
    try {
        const razorpayPaymentId = paymentEntity.id;
        const razorpayOrderId = paymentEntity.order_id;

        // Find payment
        const payment = await prisma.payment.findFirst({
            where: {
                OR: [{ gatewayId: razorpayOrderId }, { gatewayId: razorpayPaymentId }],
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: { name: true, email: true },
                        },
                    },
                },
            },
        });

        if (!payment) {
            console.error('Payment not found for failed Razorpay payment:', razorpayPaymentId);
            return;
        }

        // Update payment status
        await prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: 'FAILED',
                gatewayId: razorpayPaymentId,
            },
        });

        // Create in-app notification for payment failure
        try {
            await createNotification({
                userId: payment.case.patientId,
                type: 'PAYMENT',
                title: '❌ Payment Failed',
                message: `Your payment of ${payment.currency} ${payment.amount.toFixed(2)} could not be processed. ${paymentEntity.error_description || 'Please try again or contact support.'}`,
                link: `/patient/payments?paymentId=${payment.id}`,
                priority: 'HIGH',
                category: 'PAYMENT',
                metadata: {
                    paymentId: payment.id,
                    amount: payment.amount,
                    currency: payment.currency,
                    error: paymentEntity.error_description || 'Payment processing failed',
                },
            });
        } catch (notifError) {
            console.error('Error creating payment failure notification:', notifError);
        }

        // Send failure notification email
        try {
            const user = payment.case.patient;
            if (user?.email) {
                const emailHtml = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <style>
                            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                            .header { background: #ef4444; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                            .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444; }
                            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h1>Payment Failed</h1>
                            </div>
                            <div class="content">
                                <p>Dear ${user.name},</p>
                                <p>We were unable to process your payment. Please review the details below and try again.</p>
                                <div class="info-box">
                                    <p><strong>Payment Details:</strong></p>
                                    <p>Amount: ${payment.currency} ${payment.amount.toFixed(2)}</p>
                                    <p>Payment ID: ${payment.id.slice(0, 8)}</p>
                                    <p>Error: ${paymentEntity.error_description || 'Payment processing failed'}</p>
                                </div>
                                <p style="text-align: center;">
                                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/payments" class="button">Try Again</a>
                                </p>
                                <p>If you continue to experience issues, please contact our support team.</p>
                                <p>Best regards,<br>The AstraVeda Global Care Team</p>
                            </div>
                            <div class="footer">
                                <p>This is an automated email. Please do not reply directly to this message.</p>
                            </div>
                        </div>
                    </body>
                    </html>
                `;

                await sendEmail({
                    to: user.email,
                    subject: `Payment Failed - ${payment.currency} ${payment.amount.toFixed(2)}`,
                    html: emailHtml,
                });
            }
        } catch (emailError) {
            console.error('Error sending payment failure email:', emailError);
        }

        // Trigger webhook
        await triggerWebhook('payment.failed', {
            paymentId: payment.id,
            amount: payment.amount,
            currency: payment.currency,
            razorpayPaymentId,
            error: paymentEntity.error_description,
        });

        console.log('Payment failed and processed:', payment.id);
    } catch (error) {
        console.error('Error handling payment failed:', error);
        throw error;
    }
}

async function handleOrderPaid(orderEntity: any) {
    // Order paid is typically handled by payment.captured
    // But we can use this as a backup
    console.log('Order paid:', orderEntity.id);
}

async function handleRefundCreated(refundEntity: any) {
    try {
        const razorpayPaymentId = refundEntity.payment_id;
        const refundId = refundEntity.id;

        // Find payment and refund
        const payment = await prisma.payment.findFirst({
            where: { gatewayId: razorpayPaymentId },
            include: {
                refunds: true,
            },
        });

        if (!payment) {
            console.error('Payment not found for refund:', razorpayPaymentId);
            return;
        }

        // Update or create refund record
        const existingRefund = payment.refunds.find(
            (r: any) => r.gatewayRefundId === refundId
        );

        if (existingRefund) {
            await prisma.refund.update({
                where: { id: existingRefund.id },
                data: {
                    status: refundEntity.status === 'processed' ? 'PROCESSED' : 'PENDING',
                    gatewayRefundId: refundId,
                },
            });
        }

        console.log('Refund created:', refundId);
    } catch (error) {
        console.error('Error handling refund created:', error);
        throw error;
    }
}

async function handleRefundProcessed(refundEntity: any) {
    try {
        const refundId = refundEntity.id;

        // Find refund by gateway ID
        const refund = await prisma.refund.findFirst({
            where: { gatewayRefundId: refundId },
            include: {
                payment: true,
            },
        });

        if (!refund) {
            console.error('Refund not found:', refundId);
            return;
        }

        // Update refund status
        await prisma.refund.update({
            where: { id: refund.id },
            data: {
                status: 'PROCESSED',
            },
        });

        // Trigger webhook
        await triggerWebhook('refund.processed', {
            refundId: refund.id,
            paymentId: refund.paymentId,
            amount: refund.amount,
        });

        console.log('Refund processed:', refundId);
    } catch (error) {
        console.error('Error handling refund processed:', error);
        throw error;
    }
}

export default router;
