import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdminRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';
import { testimonialStatusEmail } from '@/lib/email-templates';

/**
 * GET /api/admin/testimonials - Get testimonials for moderation
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !isAdminRole(session.user.role as Role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || 'PENDING';
        const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1);
        const limit = 20;
        const skip = (page - 1) * limit;

        const [testimonials, total] = await Promise.all([
            prisma.videoTestimonial.findMany({
                where: { status },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.videoTestimonial.count({ where: { status } }),
        ]);

        const parsed = testimonials.map(t => {
            let beforePhotos: any[] = [];
            let afterPhotos: any[] = [];
            let tags: any[] = [];
            try { beforePhotos = t.beforePhotos ? JSON.parse(t.beforePhotos) : []; } catch {}
            try { afterPhotos = t.afterPhotos ? JSON.parse(t.afterPhotos) : []; } catch {}
            try { tags = t.tags ? JSON.parse(t.tags) : []; } catch {}
            return { ...t, beforePhotos, afterPhotos, tags };
        });

        return NextResponse.json({
            testimonials: parsed,
            pagination: { total, page, limit, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        console.error('Error fetching testimonials for moderation:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
