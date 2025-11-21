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

        const destinations = await prisma.destination.findMany({
            where,
            include: {
                _count: {
                    select: {
                        hospitals: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({ destinations });
    } catch (error) {
        console.error('Error fetching destinations:', error);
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
        const { name, slug, tagline, overview, heroImage } = body;

        if (!name) {
            return NextResponse.json(
                { error: 'Name is required' },
                { status: 400 }
            );
        }

        const finalSlug = slug || generateSlug(name);

        const existing = await prisma.destination.findUnique({
            where: { slug: finalSlug },
        });

        if (existing) {
            return NextResponse.json(
                { error: 'A destination with this slug already exists' },
                { status: 400 }
            );
        }

        const destination = await prisma.destination.create({
            data: {
                name,
                slug: finalSlug,
                tagline,
                overview,
                heroImage,
            },
        });

        return NextResponse.json({ destination }, { status: 201 });
    } catch (error) {
        console.error('Error creating destination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
