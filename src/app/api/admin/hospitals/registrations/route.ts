import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * GET - Fetch pending hospital registrations
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || 'PENDING';

        // Find hospital users with unverified emails or hospitals that are not partners yet
        const hospitalUsers = await prisma.hospitalUser.findMany({
            where: {
                user: {
                    emailVerified: status === 'PENDING' ? null : { not: null },
                    role: 'HOSPITAL',
                },
                hospital: {
                    isPartner: status === 'PENDING' ? false : true,
                },
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        emailVerified: true,
                        createdAt: true,
                    },
                },
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                        websiteUrl: true,
                        overview: true,
                        isPartner: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Filter by status
        const registrations = hospitalUsers
            .filter((hu) => {
                if (status === 'PENDING') {
                    return !hu.user.emailVerified || !hu.hospital.isPartner;
                } else if (status === 'APPROVED') {
                    return hu.user.emailVerified && hu.hospital.isPartner;
                }
                return true;
            })
            .map((hu) => ({
                id: hu.id,
                userId: hu.user.id,
                hospitalId: hu.hospital.id,
                user: hu.user,
                hospital: hu.hospital,
                role: hu.role,
                status: hu.user.emailVerified && hu.hospital.isPartner ? 'APPROVED' : 'PENDING',
                createdAt: hu.createdAt,
            }));

        return NextResponse.json({ registrations });
    } catch (error) {
        console.error('Error fetching hospital registrations:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

