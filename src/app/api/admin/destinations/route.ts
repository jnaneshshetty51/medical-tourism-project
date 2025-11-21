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

        const destinations = await prisma.destination.findMany({
            orderBy: { name: 'asc' },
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
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, slug, tagline, overview, medicalStrengths, popularTreatments, keyHospitals, connectivity, environment, stayOptions, heroImage, seoTitle, seoDesc } = body;

        if (!name || !slug) {
            return NextResponse.json({ error: 'Name and Slug are required' }, { status: 400 });
        }

        const destination = await prisma.destination.create({
            data: {
                name,
                slug,
                tagline,
                overview,
                medicalStrengths,
                popularTreatments,
                keyHospitals,
                connectivity,
                environment,
                stayOptions,
                heroImage,
                seoTitle,
                seoDesc,
            },
        });

        return NextResponse.json({ destination });
    } catch (error) {
        console.error('Error creating destination:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
