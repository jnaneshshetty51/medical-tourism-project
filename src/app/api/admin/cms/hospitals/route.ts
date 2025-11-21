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
        const destinationId = searchParams.get('destination') || '';

        const where: any = {};

        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' as const } },
                { city: { contains: search, mode: 'insensitive' as const } },
            ];
        }

        if (destinationId) {
            where.destinationId = destinationId;
        }

        const hospitals = await prisma.hospital.findMany({
            where,
            include: {
                destination: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        treatments: true,
                        quotes: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({ hospitals });
    } catch (error) {
        console.error('Error fetching hospitals:', error);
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
        const { name, slug, city, tagline, overview, destinationId, heroImage, logo } = body;

        if (!name || !city) {
            return NextResponse.json(
                { error: 'Name and city are required' },
                { status: 400 }
            );
        }

        const finalSlug = slug || generateSlug(name);

        const existing = await prisma.hospital.findUnique({
            where: { slug: finalSlug },
        });

        if (existing) {
            return NextResponse.json(
                { error: 'A hospital with this slug already exists' },
                { status: 400 }
            );
        }

        const hospital = await prisma.hospital.create({
            data: {
                name,
                slug: finalSlug,
                city,
                tagline,
                overview,
                destinationId: destinationId || null,
                heroImage,
                logo,
            },
        });

        return NextResponse.json({ hospital }, { status: 201 });
    } catch (error) {
        console.error('Error creating hospital:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
