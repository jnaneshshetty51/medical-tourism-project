import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/notifications
 * Get all notifications for the authenticated doctor
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const read = searchParams.get('read');

        const where: any = {
            userId: session.user.id,
        };

        if (read === 'true') {
            where.read = true;
        } else if (read === 'false') {
            where.read = false;
        }

        const notifications = await prisma.notification.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 100,
        });

        return NextResponse.json({ notifications });
    } catch (error) {
        console.error('Error fetching doctor notifications:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
