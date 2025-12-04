import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const hospital = await prisma.hospital.findUnique({
            where: { id },
            include: {
                destination: true,
                hospitalMembers: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true, role: true },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        return NextResponse.json({ hospital });
    } catch (error) {
        console.error('Error fetching hospital:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { name, slug, type, city, tagline, overview, accreditations, bedCount, specialties, flagshipTreatments, suitableFor, airportInfo, internalContact, websiteUrl, isPartner, destinationId, heroImage, logo, seoTitle, seoDesc } = body;

        const hospital = await prisma.hospital.update({
            where: { id },
            data: {
                name,
                slug,
                type,
                city,
                tagline,
                overview,
                accreditations,
                bedCount: bedCount ? parseInt(bedCount) : null,
                specialties,
                flagshipTreatments,
                suitableFor,
                airportInfo,
                internalContact,
                websiteUrl,
                isPartner: isPartner || false,
                destinationId: destinationId || null,
                heroImage,
                logo,
                seoTitle,
                seoDesc,
            },
        });

        return NextResponse.json({ hospital });
    } catch (error) {
        console.error('Error updating hospital:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        await prisma.hospital.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting hospital:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
