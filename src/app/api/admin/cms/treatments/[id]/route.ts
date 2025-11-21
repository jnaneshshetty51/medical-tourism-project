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

        const treatment = await prisma.treatment.findUnique({
            where: { id },
            include: {
                hospitals: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                    },
                },
                faqs: true,
            },
        });

        if (!treatment) {
            return NextResponse.json(
                { error: 'Treatment not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ treatment });
    } catch (error) {
        console.error('Error fetching treatment:', error);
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
        const { name, slug, tagline, overview, procedures, heroImage } = body;

        // If slug is being updated, check uniqueness
        if (slug) {
            const existing = await prisma.treatment.findFirst({
                where: {
                    slug,
                    NOT: { id },
                },
            });

            if (existing) {
                return NextResponse.json(
                    { error: 'A treatment with this slug already exists' },
                    { status: 400 }
                );
            }
        }

        const updateData: any = {};
        if (name !== undefined) {
            updateData.name = name;
            // Auto-update slug if name changed and no custom slug provided
            if (!slug) {
                updateData.slug = generateSlug(name);
            }
        }
        if (slug !== undefined) updateData.slug = slug;
        if (tagline !== undefined) updateData.tagline = tagline;
        if (overview !== undefined) updateData.overview = overview;
        if (procedures !== undefined) updateData.procedures = procedures;
        if (heroImage !== undefined) updateData.heroImage = heroImage;

        const treatment = await prisma.treatment.update({
            where: { id },
            data: updateData,
            include: {
                hospitals: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        return NextResponse.json({ treatment });
    } catch (error) {
        console.error('Error updating treatment:', error);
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

        await prisma.treatment.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting treatment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
