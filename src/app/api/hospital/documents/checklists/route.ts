import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/documents/checklists - Get document checklists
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
    const treatmentType = searchParams.get('treatmentType');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
      isActive: true,
    };

    if (treatmentType) where.treatmentType = treatmentType;

    const checklists = await prisma.documentChecklist.findMany({
      where,
      orderBy: [
        { isDefault: 'desc' },
        { usageCount: 'desc' },
      ],
    });

    // Parse JSON items
    const checklistsData = checklists.map((checklist) => ({
      ...checklist,
      items: checklist.items ? JSON.parse(checklist.items) : [],
    }));

    return NextResponse.json({ checklists: checklistsData });
  } catch (error) {
    console.error('Error fetching checklists:', error);
    return NextResponse.json({ error: 'Failed to fetch checklists' }, { status: 500 });
  }
}

// POST /api/hospital/documents/checklists - Create checklist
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

    const { name, description, treatmentType, items, isDefault } = data;

    if (!name || !items) {
      return NextResponse.json(
        { error: 'Name and items are required' },
        { status: 400 }
      );
    }

    const checklist = await prisma.documentChecklist.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        description,
        treatmentType,
        items: JSON.stringify(items),
        isDefault: isDefault || false,
        createdBy: session.user.id,
      },
    });

    return NextResponse.json({ checklist }, { status: 201 });
  } catch (error) {
    console.error('Error creating checklist:', error);
    return NextResponse.json({ error: 'Failed to create checklist' }, { status: 500 });
  }
}

