import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quotes/templates/[id] - Get specific template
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

    // Fetch template
    const template = await prisma.quoteTemplate.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        packages: {
          orderBy: { displayOrder: 'asc' },
        },
        versions: {
          orderBy: { versionNumber: 'desc' },
        },
        pricingRules: {
          where: { isActive: true },
        },
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Parse JSON fields
    const templateData = {
      ...template,
      inclusions: template.inclusions ? JSON.parse(template.inclusions) : [],
      exclusions: template.exclusions ? JSON.parse(template.exclusions) : [],
      packages: template.packages.map((pkg) => ({
        ...pkg,
        inclusions: pkg.inclusions ? JSON.parse(pkg.inclusions) : [],
        exclusions: pkg.exclusions ? JSON.parse(pkg.exclusions) : [],
        additionalBenefits: pkg.additionalBenefits
          ? JSON.parse(pkg.additionalBenefits)
          : [],
      })),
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

// PUT /api/hospital/quotes/templates/[id] - Update template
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

    const data = await request.json();

    // Verify ownership
    const existingTemplate = await prisma.quoteTemplate.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
        },
      },
    });

    if (!existingTemplate) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    const {
      name,
      description,
      category,
      procedureName,
      currency,
      hospitalStayDays,
      totalStayDays,
      roomType,
      inclusions,
      exclusions,
      notes,
      termsAndConditions,
      isActive,
      isDefault,
      isPublic,
      approvalStatus,
    } = data;

    // Calculate next version number
    const latestVersion = existingTemplate.versions[0];
    const nextVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

    // Update template and create new version
    const template = await prisma.quoteTemplate.update({
      where: { id },
      data: {
        name,
        description,
        category,
        procedureName,
        currency,
        hospitalStayDays,
        totalStayDays,
        roomType,
        inclusions: inclusions ? JSON.stringify(inclusions) : undefined,
        exclusions: exclusions ? JSON.stringify(exclusions) : undefined,
        notes,
        termsAndConditions,
        isActive,
        isDefault,
        isPublic,
        approvalStatus,
        versions: {
          create: {
            versionNumber: nextVersionNumber,
            changeLog: data.changeLog || 'Updated template',
            templateData: JSON.stringify({
              name,
              category,
              procedureName,
              currency,
              hospitalStayDays,
              totalStayDays,
              roomType,
              inclusions,
              exclusions,
              notes,
              termsAndConditions,
            }),
            createdBy: session.user.id,
          },
        },
      },
      include: {
        packages: true,
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 5,
        },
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

// DELETE /api/hospital/quotes/templates/[id] - Delete template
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
    const template = await prisma.quoteTemplate.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Soft delete by marking as inactive
    await prisma.quoteTemplate.update({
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
