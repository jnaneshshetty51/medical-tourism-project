import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quotes/templates/[id]/packages - List packages for template
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: templateId } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify template ownership
    const template = await prisma.quoteTemplate.findFirst({
      where: {
        id: templateId,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Fetch packages
    const packages = await prisma.quotePackage.findMany({
      where: { templateId },
      orderBy: { displayOrder: 'asc' },
    });

    // Parse JSON fields
    const packagesData = packages.map((pkg) => ({
      ...pkg,
      inclusions: pkg.inclusions ? JSON.parse(pkg.inclusions) : [],
      exclusions: pkg.exclusions ? JSON.parse(pkg.exclusions) : [],
      additionalBenefits: pkg.additionalBenefits
        ? JSON.parse(pkg.additionalBenefits)
        : [],
    }));

    return NextResponse.json({ packages: packagesData });
  } catch (error) {
    console.error('Error fetching packages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch packages' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/quotes/templates/[id]/packages - Create package
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: templateId } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify template ownership
    const template = await prisma.quoteTemplate.findFirst({
      where: {
        id: templateId,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    const data = await request.json();

    const {
      name,
      tier,
      description,
      costMin,
      costMax,
      inclusions,
      exclusions,
      additionalBenefits,
      isRecommended,
      displayOrder,
      badge,
      color,
      discountPercent,
      discountAmount,
      savingsText,
    } = data;

    // Validation
    if (!name || !costMin || !costMax) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create package
    const packageData = await prisma.quotePackage.create({
      data: {
        templateId,
        name,
        tier: tier || 'STANDARD',
        description,
        costMin: parseFloat(costMin),
        costMax: parseFloat(costMax),
        inclusions: inclusions ? JSON.stringify(inclusions) : null,
        exclusions: exclusions ? JSON.stringify(exclusions) : null,
        additionalBenefits: additionalBenefits
          ? JSON.stringify(additionalBenefits)
          : null,
        isRecommended: isRecommended || false,
        displayOrder: displayOrder || 0,
        badge,
        color,
        discountPercent: discountPercent ? parseFloat(discountPercent) : null,
        discountAmount: discountAmount ? parseFloat(discountAmount) : null,
        savingsText,
      },
    });

    return NextResponse.json({ package: packageData }, { status: 201 });
  } catch (error) {
    console.error('Error creating package:', error);
    return NextResponse.json(
      { error: 'Failed to create package' },
      { status: 500 }
    );
  }
}

