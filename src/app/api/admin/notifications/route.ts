import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/notifications - Platform-wide notifications
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const read = searchParams.get('read');
    const priority = searchParams.get('priority');
    const category = searchParams.get('category');
    const type = searchParams.get('type');

    const where: any = {
      userId: session.user.id,
    };

    if (read !== null && read !== '') {
      where.read = read === 'true';
    }
    if (priority) where.priority = priority;
    if (category) where.category = category;
    if (type) where.type = type;

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: [
        { read: 'asc' },
        { createdAt: 'desc' },
      ],
      take: 100,
    });

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

