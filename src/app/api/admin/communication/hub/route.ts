import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/communication/hub - Platform-wide communication hub data
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');

    const where: any = {};
    if (hospitalId) where.hospitalId = hospitalId;

    // Get message templates
    const templates = await prisma.messageTemplate.findMany({
      where: {
        ...where,
        isActive: true,
      },
      include: {
        hospital: {
          select: { id: true, name: true },
        },
      },
      orderBy: { usageCount: 'desc' },
    });

    // Get automation rules
    const automations = await prisma.communicationAutomation.findMany({
      where: {
        ...where,
        isActive: true,
      },
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        template: {
          select: { id: true, name: true },
        },
      },
      orderBy: { priority: 'desc' },
    });

    // Get auto-reply rules
    const autoReplies = await prisma.autoReplyRule.findMany({
      where: {
        ...where,
        isActive: true,
      },
      include: {
        hospital: {
          select: { id: true, name: true },
        },
      },
      orderBy: { priority: 'desc' },
    });

    // Get execution logs
    const executionLogs = await prisma.automationExecutionLog.findMany({
      where: {
        automation: {
          ...where,
        },
      },
      include: {
        automation: {
          select: { id: true, name: true },
        },
      },
      orderBy: { executedAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({
      templates,
      automations,
      autoReplies,
      executionLogs,
    });
  } catch (error) {
    console.error('Error fetching communication hub data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch communication hub data' },
      { status: 500 }
    );
  }
}

