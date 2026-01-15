import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// POST /api/hospital/quotes/templates/[id]/generate - Generate quote from template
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
      include: { hospital: true },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Get template
    const template = await prisma.quoteTemplate.findFirst({
      where: {
        id: templateId,
        hospitalId: hospitalUser.hospitalId,
        isActive: true,
      },
      include: {
        packages: {
          where: { isActive: true },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    const data = await request.json();
    const { caseId, packageId, customizations } = data;

    // Validation
    if (!caseId) {
      return NextResponse.json({ error: 'Case ID is required' }, { status: 400 });
    }

    // Verify case assignment
    const caseAssignment = await prisma.caseHospitalAssignment.findFirst({
      where: {
        caseId,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        case: true,
      },
    });

    if (!caseAssignment) {
      return NextResponse.json(
        { error: 'Case not assigned to this hospital' },
        { status: 404 }
      );
    }

    // Get package data if specified
    let packageData = null;
    if (packageId) {
      packageData = template.packages.find((pkg) => pkg.id === packageId);
      if (!packageData) {
        return NextResponse.json({ error: 'Package not found' }, { status: 404 });
      }
    }

    // Prepare quote data
    const quoteData: any = {
      caseId,
      hospitalId: hospitalUser.hospitalId,
      procedureName: customizations?.procedureName || template.procedureName,
      currency: customizations?.currency || template.currency,
      hospitalStayDays: customizations?.hospitalStayDays || template.hospitalStayDays,
      totalStayDays: customizations?.totalStayDays || template.totalStayDays,
      roomType: customizations?.roomType || template.roomType,
      notes: customizations?.notes || template.notes,
      termsAndConditions:
        customizations?.termsAndConditions || template.termsAndConditions,
    };

    // Use package pricing or template pricing
    if (packageData) {
      quoteData.costMin = packageData.costMin;
      quoteData.costMax = packageData.costMax;
      quoteData.inclusions = packageData.inclusions || template.inclusions;
      quoteData.exclusions = packageData.exclusions || template.exclusions;
      
      // Add package name to notes
      const packageNote = `\n\n**Package:** ${packageData.name} (${packageData.tier})`;
      quoteData.notes = (quoteData.notes || '') + packageNote;
      
      if (packageData.description) {
        quoteData.notes += `\n${packageData.description}`;
      }
    } else {
      // Manual pricing from customizations
      quoteData.costMin = customizations?.costMin;
      quoteData.costMax = customizations?.costMax;
      quoteData.inclusions = customizations?.inclusions || template.inclusions;
      quoteData.exclusions = customizations?.exclusions || template.exclusions;
    }

    // Create quote
    const quote = await prisma.quote.create({
      data: quoteData,
    });

    // Update template usage
    await prisma.quoteTemplate.update({
      where: { id: templateId },
      data: {
        usageCount: { increment: 1 },
        lastUsedAt: new Date(),
      },
    });

    // Create case history
    await prisma.caseHistory.create({
      data: {
        caseId,
        action: 'QUOTE_SUBMITTED',
        details: `Quote generated from template: ${template.name}`,
        performedBy: session.user.id,
      },
    });

    // Update case assignment status
    await prisma.caseHospitalAssignment.update({
      where: { id: caseAssignment.id },
      data: {
        status: 'SUBMITTED',
      },
    });

    return NextResponse.json({ quote }, { status: 201 });
  } catch (error) {
    console.error('Error generating quote:', error);
    return NextResponse.json(
      { error: 'Failed to generate quote' },
      { status: 500 }
    );
  }
}

