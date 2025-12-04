import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/team/collaboration/notes - Platform-wide internal notes
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');
    const noteType = searchParams.get('noteType');

    const where: any = {};
    if (hospitalId) where.hospitalId = hospitalId;
    if (noteType) where.noteType = noteType;

    const notes = await prisma.internalNote.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        case: {
          select: {
            id: true,
            patient: {
              select: { name: true },
            },
          },
        },
        author: {
          select: { id: true, name: true, email: true },
        },
        replies: {
          take: 3,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: [
        { isPinned: 'desc' },
        { createdAt: 'desc' },
      ],
      take: 100,
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notes' },
      { status: 500 }
    );
  }
}

