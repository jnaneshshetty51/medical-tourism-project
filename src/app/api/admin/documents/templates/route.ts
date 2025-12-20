import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/documents/templates - List all templates (platform-wide)
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const hospitalId = searchParams.get('hospitalId');
    const language = searchParams.get('language');
    const isActive = searchParams.get('isActive');

    const where: any = {};
    if (category) where.category = category;
    if (hospitalId) where.hospitalId = hospitalId;
    if (language) where.language = language;
    if (isActive !== null && isActive !== undefined && isActive !== '') {
      where.isActive = isActive === 'true';
    }

    const templates = await prisma.documentTemplate.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        _count: {
          select: { generatedDocuments: true },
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

// POST /api/admin/documents/templates - Create template
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { hospitalId, ...templateData } = data;

    if (!hospitalId) {
      return NextResponse.json(
        { error: 'Hospital ID is required' },
        { status: 400 }
      );
    }

    const template = await prisma.documentTemplate.create({
      data: {
        hospitalId,
        ...templateData,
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












