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

        const destination = await prisma.destination.findUnique({
            where: { id },
            include: {
                hospitals: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                    },
                },
            },
        });

        if (!destination) {
            return NextResponse.json(
                { error: 'Destination not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ destination });
    } catch (error) {
        console.error('Error fetching destination:', error);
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
        const { name, slug, tagline, overview, heroImage } = body;

        if (slug) {
            const existing = await prisma.destination.findFirst({
                where: {
                    slug,
                    NOT: { id },
                },
            });

            if (existing) {
                return NextResponse.json(
                    { error: 'A destination with this slug already exists' },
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
        if (tagline !== undefined) updateData.tagline = tagline;
        if (overview !== undefined) updateData.overview = overview;
        if (heroImage !== undefined) updateData.heroImage = heroImage;

        const destination = await prisma.destination.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json({ destination });
    } catch (error) {
        console.error('Error updating destination:', error);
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

        await prisma.destination.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting destination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
