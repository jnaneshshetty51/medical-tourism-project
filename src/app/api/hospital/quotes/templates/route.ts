import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quotes/templates - List all templates for hospital
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
      include: { hospital: true },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const isActive = searchParams.get('isActive');
    const approvalStatus = searchParams.get('approvalStatus');

    // Build filter
    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (category) {
      where.category = category;
    }

    if (isActive !== null && isActive !== undefined && isActive !== '') {
      where.isActive = isActive === 'true';
    }

    if (approvalStatus) {
      where.approvalStatus = approvalStatus;
    }

    // Fetch templates with packages
    const templates = await prisma.quoteTemplate.findMany({
      where,
      include: {
        packages: {
          where: { isActive: true },
          orderBy: { displayOrder: 'asc' },
        },
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
        },
        pricingRules: {
          where: { isActive: true },
        },
      },
      orderBy: [
        { isDefault: 'desc' },
        { usageCount: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    return NextResponse.json({ templates });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/quotes/templates - Create new template
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
      include: { hospital: true },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();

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
      isDefault,
      isPublic,
      packages,
    } = data;

    // Validation
    if (!name || !category || !procedureName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create template with packages
    const template = await prisma.quoteTemplate.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        description,
        category,
        procedureName,
        currency: currency || 'USD',
        hospitalStayDays,
        totalStayDays,
        roomType,
        inclusions: inclusions ? JSON.stringify(inclusions) : null,
        exclusions: exclusions ? JSON.stringify(exclusions) : null,
        notes,
        termsAndConditions,
        isDefault: isDefault || false,
        isPublic: isPublic || false,
        createdBy: session.user.id,
        packages: packages
          ? {
              create: packages.map((pkg: any, index: number) => ({
                name: pkg.name,
                tier: pkg.tier || 'STANDARD',
                description: pkg.description,
                costMin: pkg.costMin,
                costMax: pkg.costMax,
                inclusions: pkg.inclusions
                  ? JSON.stringify(pkg.inclusions)
                  : null,
                exclusions: pkg.exclusions
                  ? JSON.stringify(pkg.exclusions)
                  : null,
                additionalBenefits: pkg.additionalBenefits
                  ? JSON.stringify(pkg.additionalBenefits)
                  : null,
                isRecommended: pkg.isRecommended || false,
                displayOrder: pkg.displayOrder !== undefined ? pkg.displayOrder : index,
                badge: pkg.badge,
                color: pkg.color,
                discountPercent: pkg.discountPercent,
                discountAmount: pkg.discountAmount,
                savingsText: pkg.savingsText,
              })),
            }
          : undefined,
        versions: {
          create: {
            versionNumber: 1,
            changeLog: 'Initial version',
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
        versions: true,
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
