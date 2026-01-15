import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/capacity/alerts - Get capacity alerts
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
    const status = searchParams.get('status');
    const severity = searchParams.get('severity');

    const where: any = { hospitalId: hospitalUser.hospitalId };
    if (status) where.status = status;
    if (severity) where.severity = severity;

    const alerts = await prisma.capacityAlert.findMany({
      where,
      orderBy: [
        { severity: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
  }
}

// POST /api/hospital/capacity/alerts - Create capacity alert
export async function POST(request: Request) {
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

    const data = await request.json();

    const {
      alertType,
      severity,
      title,
      message,
      resourceType,
      resourceId,
      currentUsage,
      capacityLimit,
      utilizationPct,
    } = data;

    if (!alertType || !title || !message) {
      return NextResponse.json(
        { error: 'Alert type, title, and message are required' },
        { status: 400 }
      );
    }

    const alert = await prisma.capacityAlert.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        alertType,
        severity: severity || 'MEDIUM',
        title,
        message,
        resourceType,
        resourceId,
        currentUsage: currentUsage ? parseFloat(currentUsage) : null,
        capacityLimit: capacityLimit ? parseFloat(capacityLimit) : null,
        utilizationPct: utilizationPct ? parseFloat(utilizationPct) : null,
      },
    });

    return NextResponse.json({ alert }, { status: 201 });
  } catch (error) {
    console.error('Error creating alert:', error);
    return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 });
  }
}

