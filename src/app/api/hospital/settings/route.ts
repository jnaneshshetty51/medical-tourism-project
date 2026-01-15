import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET hospital settings
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: {
                hospital: {
                    include: {
                        destination: true,
                    },
                },
            },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        return NextResponse.json({ hospital: hospitalUser.hospital });
    } catch (error) {
        console.error('Error fetching settings:', error);
        return NextResponse.json(
            { error: 'Failed to fetch settings' },
            { status: 500 }
        );
    }
}

// PATCH update hospital settings
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            select: { hospitalId: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const body = await request.json();
        const {
            name,
            overview,
            tagline,
            city,
            type,
            websiteUrl,
            accreditations,
            specialties,
            bedCount,
            // Add other hospital fields as needed
        } = body;

        const hospital = await prisma.hospital.update({
            where: { id: hospitalUser.hospitalId },
            data: {
                ...(name && { name }),
                ...(overview && { overview }),
                ...(tagline && { tagline }),
                ...(city && { city }),
                ...(type && { type }),
                ...(websiteUrl && { websiteUrl }),
                ...(accreditations && { accreditations }),
                ...(specialties && { specialties }),
                ...(bedCount !== undefined && { bedCount }),
            },
        });

        return NextResponse.json({ hospital, success: true });
    } catch (error) {
        console.error('Error updating settings:', error);
        return NextResponse.json(
            { error: 'Failed to update settings' },
            { status: 500 }
        );
    }
}


