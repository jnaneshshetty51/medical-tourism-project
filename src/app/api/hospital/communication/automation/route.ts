import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/communication/automation - List automation rules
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
    const triggerType = searchParams.get('triggerType');
    const isActive = searchParams.get('isActive');

    const where: any = { hospitalId: hospitalUser.hospitalId };
    if (triggerType) where.triggerType = triggerType;
    if (isActive) where.isActive = isActive === 'true';

    const automations = await prisma.communicationAutomation.findMany({
      where,
      include: {
        template: true,
        _count: {
          select: { executionLogs: true },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    const automationsData = automations.map((a) => ({
      ...a,
      triggerCondition: a.triggerCondition
        ? JSON.parse(a.triggerCondition)
        : null,
    }));

    return NextResponse.json({ automations: automationsData });
  } catch (error) {
    console.error('Error fetching automations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch automations' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/communication/automation - Create automation rule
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
      name,
      description,
      triggerType,
      triggerCondition,
      triggerOffset,
      triggerOffsetUnit,
      templateId,
      sendEmail,
      sendSMS,
      sendWhatsApp,
      sendInApp,
      targetRecipient,
      priority,
      maxRetries,
      retryOnFailure,
    } = data;

    if (!name || !triggerType) {
      return NextResponse.json(
        { error: 'Name and trigger type are required' },
        { status: 400 }
      );
    }

    const automation = await prisma.communicationAutomation.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        description,
        triggerType,
        triggerCondition: triggerCondition
          ? JSON.stringify(triggerCondition)
          : null,
        triggerOffset,
        triggerOffsetUnit,
        templateId,
        sendEmail: sendEmail !== false,
        sendSMS: sendSMS || false,
        sendWhatsApp: sendWhatsApp || false,
        sendInApp: sendInApp !== false,
        targetRecipient: targetRecipient || 'PATIENT',
        priority: priority || 0,
        maxRetries: maxRetries || 3,
        retryOnFailure: retryOnFailure !== false,
        createdBy: session.user.id,
      },
      include: {
        template: true,
      },
    });

    return NextResponse.json({ automation }, { status: 201 });
  } catch (error) {
    console.error('Error creating automation:', error);
    return NextResponse.json(
      { error: 'Failed to create automation' },
      { status: 500 }
    );
  }
}

