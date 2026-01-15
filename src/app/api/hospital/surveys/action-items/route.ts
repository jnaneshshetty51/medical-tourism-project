import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surveys/action-items - Get action items from negative feedback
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

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (status) where.status = status;

    const actionItems = await prisma.surveyActionItem.findMany({
      where,
      orderBy: [
        { severity: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    const summary = {
      total: actionItems.length,
      pending: actionItems.filter((a) => a.status === 'PENDING').length,
      inProgress: actionItems.filter((a) => a.status === 'IN_PROGRESS').length,
      resolved: actionItems.filter((a) => a.status === 'RESOLVED').length,
      critical: actionItems.filter((a) => a.severity === 'CRITICAL').length,
    };

    return NextResponse.json({ actionItems, summary });
  } catch (error) {
    console.error('Error fetching action items:', error);
    return NextResponse.json({ error: 'Failed to fetch action items' }, { status: 500 });
  }
}

// POST /api/hospital/surveys/action-items - Create action item from negative feedback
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
      surveyId,
      responseId,
      title,
      description,
      category,
      severity,
      patientFeedback,
      npsScore,
      assignedTo,
    } = data;

    if (!surveyId || !title || !description) {
      return NextResponse.json(
        { error: 'Survey ID, title, and description are required' },
        { status: 400 }
      );
    }

    const actionItem = await prisma.surveyActionItem.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        surveyId,
        responseId,
        title,
        description,
        category: category || 'SERVICE_QUALITY',
        severity: severity || 'MEDIUM',
        patientFeedback,
        npsScore,
        assignedTo,
        assignedAt: assignedTo ? new Date() : null,
      },
    });

    // Notify assigned user
    if (assignedTo) {
      await prisma.notification.create({
        data: {
          userId: assignedTo,
          type: 'ACTION_ITEM',
          title: '⚠️ Action Item from Survey Feedback',
          message: title,
          link: '/hospital/surveys?tab=action-items',
          priority: severity === 'CRITICAL' ? 'URGENT' : 'HIGH',
          category: 'SURVEY',
        },
      });
    }

    return NextResponse.json({ actionItem }, { status: 201 });
  } catch (error) {
    console.error('Error creating action item:', error);
    return NextResponse.json({ error: 'Failed to create action item' }, { status: 500 });
  }
}

