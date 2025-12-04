import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/documents/requests - Platform-wide document requests
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const documentType = searchParams.get('documentType');

    const where: any = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (documentType) where.documentType = documentType;

    const requests = await prisma.documentRequest.findMany({
      where,
      include: {
        case: {
          select: {
            id: true,
            patient: {
              select: { name: true, email: true },
            },
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
      take: 200,
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error('Error fetching document requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch document requests' },
      { status: 500 }
    );
  }
}

