import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surveys - Get all surveys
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
    const caseId = searchParams.get('caseId');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (status) where.status = status;
    if (caseId) where.caseId = caseId;

    const surveys = await prisma.survey.findMany({
      where,
      include: {
        template: true,
        case: {
          include: {
            patient: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        responses: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Parse JSON fields
    const surveysWithParsed = surveys.map((survey) => ({
      ...survey,
      questions: survey.questions ? JSON.parse(survey.questions) : [],
    }));

    // Calculate summary
    const totalSent = surveys.filter((s) => s.status === 'SENT' || s.status === 'COMPLETED').length;
    const totalCompleted = surveys.filter((s) => s.status === 'COMPLETED').length;
    const responseRate = totalSent > 0 ? (totalCompleted / totalSent) * 100 : 0;

    return NextResponse.json({
      surveys: surveysWithParsed,
      summary: {
        total: surveys.length,
        sent: totalSent,
        completed: totalCompleted,
        responseRate: responseRate.toFixed(1),
      },
    });
  } catch (error) {
    console.error('Error fetching surveys:', error);
    return NextResponse.json({ error: 'Failed to fetch surveys' }, { status: 500 });
  }
}

// POST /api/hospital/surveys - Create and send survey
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
    const { templateId, caseId, patientId, sendNow } = data;

    if (!templateId || !patientId) {
      return NextResponse.json(
        { error: 'Template ID and patient ID are required' },
        { status: 400 }
      );
    }

    const template = await prisma.surveyTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Generate unique survey token
    const surveyToken = `survey-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Set expiry (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const survey = await prisma.survey.create({
      data: {
        templateId,
        hospitalId: hospitalUser.hospitalId,
        caseId,
        patientId,
        surveyType: template.surveyType,
        questions: template.questions, // Snapshot
        surveyToken,
        expiresAt,
        status: sendNow ? 'SENT' : 'PENDING',
        sentAt: sendNow ? new Date() : null,
        sentVia: sendNow ? template.deliveryMethod : null,
      },
      include: {
        case: {
          include: {
            patient: true,
          },
        },
      },
    });

    // Update template stats
    await prisma.surveyTemplate.update({
      where: { id: templateId },
      data: {
        sentCount: { increment: 1 },
      },
    });

    // Send notification to patient
    if (sendNow) {
      await prisma.notification.create({
        data: {
          userId: patientId,
          type: 'SURVEY',
          title: '📋 Survey Request',
          message: 'We would love your feedback on your experience',
          link: `/patient/surveys/${survey.surveyToken}`,
          priority: 'NORMAL',
          category: 'SURVEY',
        },
      });
    }

    return NextResponse.json({ survey }, { status: 201 });
  } catch (error) {
    console.error('Error creating survey:', error);
    return NextResponse.json({ error: 'Failed to create survey' }, { status: 500 });
  }
}

