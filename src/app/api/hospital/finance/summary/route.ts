import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/finance/summary - Get financial summary
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
    const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));

    // Try to get existing summary
    let summary = await prisma.financialSummary.findUnique({
      where: {
        hospitalId_month_year: {
          hospitalId: hospitalUser.hospitalId,
          month,
          year,
        },
      },
    });

    // If no summary exists, generate one
    if (!summary) {
      // Get all payments for this hospital in the period
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      const hospitalCases = await prisma.case.findMany({
        where: {
          hospitalAssignments: {
            some: { hospitalId: hospitalUser.hospitalId },
          },
        },
        select: { id: true },
      });

      const caseIds = hospitalCases.map((c) => c.id);

      const payments = await prisma.payment.findMany({
        where: {
          caseId: { in: caseIds },
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      });

      // Calculate metrics
      const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
      const paidAmount = payments
        .filter((p) => p.status === 'PAID')
        .reduce((sum, p) => sum + p.amount, 0);
      const pendingAmount = payments
        .filter((p) => p.status === 'PENDING')
        .reduce((sum, p) => sum + p.amount, 0);
      const refundedAmount = payments.reduce((sum, p) => sum + (p.refundAmount || 0), 0);

      const totalCommission = payments.reduce((sum, p) => sum + (p.platformFee || 0), 0);
      const commissionPaid = payments
        .filter((p) => p.commissionPaid)
        .reduce((sum, p) => sum + (p.platformFee || 0), 0);
      const commissionPending = totalCommission - commissionPaid;

      const totalPayments = payments.length;
      const successfulPayments = payments.filter((p) => p.status === 'PAID').length;
      const failedPayments = payments.filter((p) => p.status === 'FAILED').length;
      const refundCount = payments.filter((p) => p.refundAmount && p.refundAmount > 0).length;

      const averagePayment = totalPayments > 0 ? totalRevenue / totalPayments : 0;
      const averageRefund = refundCount > 0 ? refundedAmount / refundCount : 0;

      // Payment method breakdown
      const methodBreakdown: Record<string, number> = {};
      payments.forEach((p) => {
        if (p.paymentMethod) {
          methodBreakdown[p.paymentMethod] = (methodBreakdown[p.paymentMethod] || 0) + p.amount;
        }
      });

      // Status breakdown
      const statusBreakdown: Record<string, number> = {};
      payments.forEach((p) => {
        statusBreakdown[p.status] = (statusBreakdown[p.status] || 0) + 1;
      });

      summary = await prisma.financialSummary.create({
        data: {
          hospitalId: hospitalUser.hospitalId,
          month,
          year,
          totalRevenue,
          paidAmount,
          pendingAmount,
          refundedAmount,
          totalCommission,
          commissionPaid,
          commissionPending,
          totalPayments,
          successfulPayments,
          failedPayments,
          refundCount,
          averagePayment,
          averageRefund,
          paymentMethodBreakdown: JSON.stringify(methodBreakdown),
          statusBreakdown: JSON.stringify(statusBreakdown),
        },
      });
    }

    // Parse JSON fields
    const summaryWithParsed = {
      ...summary,
      paymentMethodBreakdown: summary.paymentMethodBreakdown
        ? JSON.parse(summary.paymentMethodBreakdown)
        : {},
      statusBreakdown: summary.statusBreakdown ? JSON.parse(summary.statusBreakdown) : {},
    };

    return NextResponse.json({ summary: summaryWithParsed });
  } catch (error) {
    console.error('Error fetching financial summary:', error);
    return NextResponse.json({ error: 'Failed to fetch summary' }, { status: 500 });
  }
}

