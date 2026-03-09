import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

async function requireAdmin(session: any) {
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'STAFF')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return null;
}

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const authError = await requireAdmin(session);
        if (authError) return authError;

        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
        const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
        const skip = (page - 1) * pageSize;

        const where: any = {};
        if (search.trim()) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { specialization: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { hospital: { name: { contains: search, mode: 'insensitive' } } },
            ];
        }

        const [doctors, total] = await Promise.all([
            prisma.doctor.findMany({
                where,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    specialization: true,
                    isActive: true,
                    isAvailable: true,
                    totalCases: true,
                    successRate: true,
                    yearsExperience: true,
                    createdAt: true,
                    hospital: { select: { id: true, name: true, city: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: pageSize,
            }),
            prisma.doctor.count({ where }),
        ]);

        return NextResponse.json({ doctors, total, page, pageSize });
    } catch (error: any) {
        console.error('Error fetching admin doctors:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
