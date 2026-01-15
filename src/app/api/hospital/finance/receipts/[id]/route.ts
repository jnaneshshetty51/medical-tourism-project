import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/finance/receipts/[id] - Generate receipt
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        case: {
          include: {
            patient: true,
            hospitalAssignments: {
              include: {
                hospital: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    // Generate receipt HTML (simplified - in production would use PDF library)
    const receiptHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Receipt - ${payment.receiptNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .receipt-info { margin: 30px 0; }
          .info-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; }
          .amount { font-size: 24px; color: #28a745; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Payment Receipt</h1>
          <p>Receipt #: ${payment.receiptNumber}</p>
        </div>
        <div class="receipt-info">
          <div class="info-row">
            <span class="label">Date:</span>
            <span>${new Date(payment.paidDate || payment.createdAt).toLocaleDateString()}</span>
          </div>
          <div class="info-row">
            <span class="label">Patient:</span>
            <span>${payment.case.patient.name}</span>
          </div>
          <div class="info-row">
            <span class="label">Hospital:</span>
            <span>${payment.case.hospitalAssignments[0]?.hospital.name || 'N/A'}</span>
          </div>
          <div class="info-row">
            <span class="label">Payment Method:</span>
            <span>${payment.paymentMethod || 'N/A'}</span>
          </div>
          <div class="info-row">
            <span class="label">Transaction ID:</span>
            <span>${payment.transactionId || 'N/A'}</span>
          </div>
          <div class="info-row" style="margin-top: 30px; border-top: 2px solid #333; padding-top: 20px;">
            <span class="label">Amount Paid:</span>
            <span class="amount">${payment.currency} ${payment.amount.toFixed(2)}</span>
          </div>
        </div>
        <p style="text-align: center; color: #666; margin-top: 40px;">Thank you for your payment!</p>
      </body>
      </html>
    `;

    return new NextResponse(receiptHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Error generating receipt:', error);
    return NextResponse.json({ error: 'Failed to generate receipt' }, { status: 500 });
  }
}

