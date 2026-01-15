import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/documents/templates - List all templates
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const language = searchParams.get('language');
    const isActive = searchParams.get('isActive');

    // Build filter
    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (category) {
      where.category = category;
    }

    if (language) {
      where.language = language;
    }

    if (isActive !== null && isActive !== undefined && isActive !== '') {
      where.isActive = isActive === 'true';
    }

    const templates = await prisma.documentTemplate.findMany({
      where,
      include: {
        _count: {
          select: {
            generatedDocuments: true,
          },
        },
      },
      orderBy: [
        { isDefault: 'desc' },
        { usageCount: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    // Parse JSON fields
    const templatesData = templates.map((template) => ({
      ...template,
      variables: template.variables ? JSON.parse(template.variables) : [],
      signatureFields: template.signatureFields
        ? JSON.parse(template.signatureFields)
        : [],
    }));

    return NextResponse.json({ templates: templatesData });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/documents/templates - Create new template
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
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
      category,
      content,
      language,
      variables,
      header,
      footer,
      styles,
      pageSize,
      orientation,
      requiresSignature,
      signatureFields,
      version,
      isDefault,
    } = data;

    // Validation
    if (!name || !category || !content) {
      return NextResponse.json(
        { error: 'Name, category, and content are required' },
        { status: 400 }
      );
    }

    const template = await prisma.documentTemplate.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        description,
        category,
        content,
        language: language || 'en',
        variables: variables ? JSON.stringify(variables) : null,
        header,
        footer,
        styles,
        pageSize: pageSize || 'A4',
        orientation: orientation || 'portrait',
        requiresSignature: requiresSignature || false,
        signatureFields: signatureFields
          ? JSON.stringify(signatureFields)
          : null,
        version: version || '1.0',
        isDefault: isDefault || false,
        createdBy: session.user.id,
      },
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error('Error creating template:', error);
    return NextResponse.json(
      { error: 'Failed to create template' },
      { status: 500 }
    );
  }
}

