import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const treatments = await prisma.treatment.findMany({
            orderBy: { name: 'asc' },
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
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, slug, tagline, overview, whyIndia, procedures, costs, stayInfo, recovery, popularCities, heroImage, seoTitle, seoDesc } = body;

        if (!name || !slug) {
            return NextResponse.json({ error: 'Name and Slug are required' }, { status: 400 });
        }

        const treatment = await prisma.treatment.create({
            data: {
                name,
                slug,
                tagline,
                overview,
                whyIndia,
                procedures,
                costs,
                stayInfo,
                recovery,
                popularCities, // Expecting JSON string or null
                heroImage,
                seoTitle,
                seoDesc,
            },
        });

        return NextResponse.json({ treatment });
    } catch (error) {
        console.error('Error creating treatment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
