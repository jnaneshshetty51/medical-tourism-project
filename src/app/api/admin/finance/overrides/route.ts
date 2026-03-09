import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

async function requireAdmin(session: any) {
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (!user || !['SUPER_ADMIN', 'STAFF'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const authError = await requireAdmin(session);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const skip = (page - 1) * limit;

    // Use AuditLog to track financial overrides
    const where = {
      action: { contains: 'FINANCIAL', mode: 'insensitive' as const },
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    const overrides = logs.map(log => {
      let details: any = null;
      try { details = log.details ? JSON.parse(log.details) : null; } catch {}
      return {
        id: log.id,
        userId: log.userId,
        action: log.action,
        resource: log.resource,
        resourceId: log.resourceId,
        details,
        createdAt: log.createdAt,
        user: log.user,
      };
    });

    return NextResponse.json({ overrides, total, page, limit });
  } catch (error) {
    console.error('Error fetching financial overrides:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const authError = await requireAdmin(session);
    if (authError) return authError;

    const body = await request.json();
    const { paymentId, amount, reason, type } = body;

    if (!paymentId || !amount || !reason || !type) {
      return NextResponse.json({ error: 'paymentId, amount, reason, and type are required' }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

    let updatedPayment;

    if (type === 'ADJUST') {
      updatedPayment = await prisma.payment.update({
        where: { id: paymentId },
        data: { amount },
      });
    } else if (type === 'WAIVE') {
      updatedPayment = await prisma.payment.update({
        where: { id: paymentId },
        data: { amount: 0, notes: reason },
      });
    } else if (type === 'REFUND') {
      updatedPayment = await prisma.payment.update({
        where: { id: paymentId },
        data: { refundAmount: amount, refundReason: reason, status: 'REFUNDED' },
      });
    } else {
      return NextResponse.json({ error: 'Invalid override type' }, { status: 400 });
    }

    // Log the override in audit
    await prisma.auditLog.create({
      data: {
        userId: session!.user.id,
        action: `FINANCIAL_OVERRIDE_${type}`,
        resource: 'Payment',
        resourceId: paymentId,
        details: JSON.stringify({ amount, reason, type, originalAmount: payment.amount }),
      },
    });

    return NextResponse.json({ success: true, payment: updatedPayment });
  } catch (error) {
    console.error('Error creating financial override:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
