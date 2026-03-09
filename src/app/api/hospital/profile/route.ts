import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET - Fetch hospital user profile
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: {
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                        type: true,
                        logo: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        image: true,
                        country: true,
                        city: true,
                        address: true,
                        notificationPreferences: true,
                        createdAt: true,
                    },
                },
            },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        return NextResponse.json({
            profile: {
                user: hospitalUser.user,
                hospital: hospitalUser.hospital,
                role: hospitalUser.role,
            },
        });
    } catch (error) {
        console.error('Error fetching hospital profile:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * PATCH - Update hospital user profile (alias for PUT)
 */
export async function PATCH(req: Request) {
    return PUT(req);
}

/**
 * PUT - Update hospital user profile
 */
export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { name, phone, country, city, address, image, notificationPreferences } = body;

        // Update user profile
        const updatedUser = await prisma.user.update({
            where: { id: session.user.id },
            data: {
                ...(name !== undefined && { name }),
                ...(phone !== undefined && { phone }),
                ...(country !== undefined && { country }),
                ...(city !== undefined && { city }),
                ...(address !== undefined && { address }),
                ...(image !== undefined && { image }),
                ...(notificationPreferences !== undefined && { notificationPreferences }),
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                image: true,
                country: true,
                city: true,
                address: true,
                notificationPreferences: true,
            },
        });

        return NextResponse.json({ user: updatedUser });
    } catch (error) {
        console.error('Error updating hospital profile:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

