import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/admin-utils';
import { generateSlug } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const hospital = await prisma.hospital.findUnique({
            where: { id },
            include: {
                destination: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                treatments: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        if (!hospital) {
            return NextResponse.json(
                { error: 'Hospital not found' },
                { status: 404 }
            );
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

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { name, slug, city, tagline, overview, destinationId, heroImage, logo } = body;

        if (slug) {
            const existing = await prisma.hospital.findFirst({
                where: {
                    slug,
                    NOT: { id },
                },
            });

            if (existing) {
                return NextResponse.json(
                    { error: 'A hospital with this slug already exists' },
                    { status: 400 }
                );
            }
        }

        const updateData: any = {};
        if (name !== undefined) {
            updateData.name = name;
            if (!slug) {
                updateData.slug = generateSlug(name);
            }
        }
        if (slug !== undefined) updateData.slug = slug;
        if (city !== undefined) updateData.city = city;
        if (tagline !== undefined) updateData.tagline = tagline;
        if (overview !== undefined) updateData.overview = overview;
        if (destinationId !== undefined) updateData.destinationId = destinationId || null;
        if (heroImage !== undefined) updateData.heroImage = heroImage;
        if (logo !== undefined) updateData.logo = logo;

        const hospital = await prisma.hospital.update({
            where: { id },
            data: updateData,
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

        if (!session || !isSuperAdmin(session)) {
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
