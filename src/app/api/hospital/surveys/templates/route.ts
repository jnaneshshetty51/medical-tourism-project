import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surveys/templates - Get survey templates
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

    const templates = await prisma.surveyTemplate.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      orderBy: [
        { isDefault: 'desc' },
        { sentCount: 'desc' },
      ],
    });

    // Parse JSON fields
    const templatesWithParsed = templates.map((template) => ({
      ...template,
      questions: template.questions ? JSON.parse(template.questions) : [],
    }));

    return NextResponse.json({ templates: templatesWithParsed });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 });
  }
}

// POST /api/hospital/surveys/templates - Create survey template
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
      surveyType,
      questions,
      hasNPS,
      npsQuestion,
      triggerType,
      triggerDelay,
      deliveryMethod,
      isDefault,
    } = data;

    if (!name || !questions) {
      return NextResponse.json(
        { error: 'Name and questions are required' },
        { status: 400 }
      );
    }

    const template = await prisma.surveyTemplate.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        description,
        surveyType: surveyType || 'SATISFACTION',
        questions: JSON.stringify(questions),
        hasNPS: hasNPS !== false,
        npsQuestion,
        triggerType: triggerType || 'POST_TREATMENT',
        triggerDelay: triggerDelay || 7,
        deliveryMethod: deliveryMethod || 'EMAIL',
        isDefault: isDefault || false,
        createdBy: session.user.id,
      },
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error('Error creating template:', error);
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 });
  }
}

