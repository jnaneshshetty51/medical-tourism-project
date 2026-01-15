import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/documents/templates/[id] - Get specific template
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const template = await prisma.documentTemplate.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        _count: {
          select: {
            generatedDocuments: true,
          },
        },
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Parse JSON fields
    const templateData = {
      ...template,
      variables: template.variables ? JSON.parse(template.variables) : [],
      signatureFields: template.signatureFields
        ? JSON.parse(template.signatureFields)
        : [],
    };

    return NextResponse.json({ template: templateData });
  } catch (error) {
    console.error('Error fetching template:', error);
    return NextResponse.json(
      { error: 'Failed to fetch template' },
      { status: 500 }
    );
  }
}

// PUT /api/hospital/documents/templates/[id] - Update template
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify ownership
    const existing = await prisma.documentTemplate.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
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
      isActive,
      isDefault,
    } = data;

    const template = await prisma.documentTemplate.update({
      where: { id },
      data: {
        name,
        description,
        category,
        content,
        language,
        variables: variables ? JSON.stringify(variables) : undefined,
        header,
        footer,
        styles,
        pageSize,
        orientation,
        requiresSignature,
        signatureFields: signatureFields
          ? JSON.stringify(signatureFields)
          : undefined,
        version,
        isActive,
        isDefault,
      },
    });

    return NextResponse.json({ template });
  } catch (error) {
    console.error('Error updating template:', error);
    return NextResponse.json(
      { error: 'Failed to update template' },
      { status: 500 }
    );
  }
}

// DELETE /api/hospital/documents/templates/[id] - Delete template
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify ownership
    const template = await prisma.documentTemplate.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Soft delete
    await prisma.documentTemplate.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting template:', error);
    return NextResponse.json(
      { error: 'Failed to delete template' },
      { status: 500 }
    );
  }
}

