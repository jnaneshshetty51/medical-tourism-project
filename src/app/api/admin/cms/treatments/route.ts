import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/admin-utils';
import { generateSlug } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';

        const where = search
            ? {
                OR: [
                    { name: { contains: search, mode: 'insensitive' as const } },
                    { tagline: { contains: search, mode: 'insensitive' as const } },
                ],
            }
            : {};

        const treatments = await prisma.treatment.findMany({
            where,
            include: {
                hospitals: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        hospitals: true,
                        faqs: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({ treatments });
    } catch (error) {
        console.error('Error fetching treatments:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, slug, tagline, overview, procedures, heroImage } = body;

        if (!name) {
            return NextResponse.json(
                { error: 'Name is required' },
                { status: 400 }
            );
        }

        // Generate slug if not provided
        const finalSlug = slug || generateSlug(name);

        // Check if slug already exists
        const existing = await prisma.treatment.findUnique({
            where: { slug: finalSlug },
        });

        if (existing) {
            return NextResponse.json(
                { error: 'A treatment with this slug already exists' },
                { status: 400 }
            );
        }

        const treatment = await prisma.treatment.create({
            data: {
                name,
                slug: finalSlug,
                tagline,
                overview,
                procedures,
                heroImage,
            },
        });

        return NextResponse.json({ treatment }, { status: 201 });
    } catch (error) {
        console.error('Error creating treatment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
