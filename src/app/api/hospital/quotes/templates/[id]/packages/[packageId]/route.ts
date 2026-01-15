import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT /api/hospital/quotes/templates/[id]/packages/[packageId] - Update package
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; packageId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { packageId } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify package ownership
    const existingPackage = await prisma.quotePackage.findUnique({
      where: { id: packageId },
      include: {
        template: true,
      },
    });

    if (!existingPackage || existingPackage.template.hospitalId !== hospitalUser.hospitalId) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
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
      isActive,
    } = data;

    // Update package
    const packageData = await prisma.quotePackage.update({
      where: { id: packageId },
      data: {
        name,
        tier,
        description,
        costMin: costMin ? parseFloat(costMin) : undefined,
        costMax: costMax ? parseFloat(costMax) : undefined,
        inclusions: inclusions ? JSON.stringify(inclusions) : undefined,
        exclusions: exclusions ? JSON.stringify(exclusions) : undefined,
        additionalBenefits: additionalBenefits
          ? JSON.stringify(additionalBenefits)
          : undefined,
        isRecommended,
        displayOrder,
        badge,
        color,
        discountPercent: discountPercent !== undefined ? (discountPercent ? parseFloat(discountPercent) : null) : undefined,
        discountAmount: discountAmount !== undefined ? (discountAmount ? parseFloat(discountAmount) : null) : undefined,
        savingsText,
        isActive,
      },
    });

    return NextResponse.json({ package: packageData });
  } catch (error) {
    console.error('Error updating package:', error);
    return NextResponse.json(
      { error: 'Failed to update package' },
      { status: 500 }
    );
  }
}

// DELETE /api/hospital/quotes/templates/[id]/packages/[packageId] - Delete package
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; packageId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { packageId } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify package ownership
    const existingPackage = await prisma.quotePackage.findUnique({
      where: { id: packageId },
      include: {
        template: true,
      },
    });

    if (!existingPackage || existingPackage.template.hospitalId !== hospitalUser.hospitalId) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }

    // Soft delete
    await prisma.quotePackage.update({
      where: { id: packageId },
      data: { isActive: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting package:', error);
    return NextResponse.json(
      { error: 'Failed to delete package' },
      { status: 500 }
    );
  }
}

