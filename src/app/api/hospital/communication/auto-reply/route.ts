import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/communication/auto-reply - List auto-reply rules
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

    const rules = await prisma.autoReplyRule.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      orderBy: [
        { priority: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    const rulesData = rules.map((rule) => ({
      ...rule,
      keywords: rule.keywords ? JSON.parse(rule.keywords) : [],
    }));

    return NextResponse.json({ rules: rulesData });
  } catch (error) {
    console.error('Error fetching auto-reply rules:', error);
    return NextResponse.json(
      { error: 'Failed to fetch auto-reply rules' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/communication/auto-reply - Create auto-reply rule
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
      keywords,
      replyMessage,
      priority,
      maxUsagePerCase,
      cooldownMinutes,
    } = data;

    if (!name || !keywords || !replyMessage) {
      return NextResponse.json(
        { error: 'Name, keywords, and reply message are required' },
        { status: 400 }
      );
    }

    const rule = await prisma.autoReplyRule.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        description,
        keywords: JSON.stringify(keywords),
        replyMessage,
        priority: priority || 0,
        maxUsagePerCase,
        cooldownMinutes: cooldownMinutes || 60,
        createdBy: session.user.id,
      },
    });

    return NextResponse.json({ rule }, { status: 201 });
  } catch (error) {
    console.error('Error creating auto-reply rule:', error);
    return NextResponse.json(
      { error: 'Failed to create auto-reply rule' },
      { status: 500 }
    );
  }
}

