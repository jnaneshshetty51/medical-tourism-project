import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q');
    const type = searchParams.get('type') || 'all';

    if (!query || query.length < 2) {
        return NextResponse.json({ results: [] });
    }

    try {
        const results = [];

        if (type === 'all' || type === 'treatment') {
            const treatments = await prisma.treatment.findMany({
                where: {
                    OR: [
                        { name: { contains: query } }, // Case-insensitive handled by DB usually, or need mode: 'insensitive' for Postgres
                        { overview: { contains: query } }
                    ]
                },
                take: 5,
                select: { id: true, name: true, slug: true }
            });
            results.push(...treatments.map(t => ({ ...t, type: 'treatment', url: `/treatments/${t.slug}` })));
        }

        if (type === 'all' || type === 'destination') {
            const destinations = await prisma.destination.findMany({
                where: {
                    OR: [
                        { name: { contains: query } },
                        { overview: { contains: query } }
                    ]
                },
                take: 5,
                select: { id: true, name: true, slug: true }
            });
            results.push(...destinations.map(d => ({ ...d, type: 'destination', url: `/destinations/${d.slug}` })));
        }

        if (type === 'all' || type === 'hospital') {
            const hospitals = await prisma.hospital.findMany({
                where: {
                    name: { contains: query }
                },
                take: 5,
                select: { id: true, name: true, slug: true }
            });
            results.push(...hospitals.map(h => ({ ...h, type: 'hospital', url: `/hospitals/${h.slug}` })));
        }

        return NextResponse.json({ results });
    } catch (error) {
        console.error('Search error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
