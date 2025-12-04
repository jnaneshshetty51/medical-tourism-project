import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category') || 'all';
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!query) {
      return NextResponse.json({
        results: [],
        total: 0,
      });
    }

    // Log search query for analytics
    await logSearch(query);

    const results: any[] = [];

    // Search treatments
    if (category === 'all' || category === 'treatments') {
      const treatments = await prisma.treatment.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { category: { contains: query, mode: 'insensitive' } },
            { overview: { contains: query, mode: 'insensitive' } },
            { benefits: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
      });

      treatments.forEach(t => {
        results.push({
          id: t.id,
          type: 'treatment',
          title: t.name,
          subtitle: t.category,
          description: t.overview,
          url: `/treatments/${t.slug}`,
          category: t.priceRange,
          image: t.imageUrl,
        });
      });
    }

    // Search hospitals
    if (category === 'all' || category === 'hospitals') {
      const hospitals = await prisma.hospital.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { city: { contains: query, mode: 'insensitive' } },
            { specialties: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
      });

      hospitals.forEach(h => {
        results.push({
          id: h.id,
          type: 'hospital',
          title: h.name,
          subtitle: h.city,
          description: h.description,
          url: `/hospitals/${h.slug}`,
          category: h.rating ? `${h.rating}⭐` : undefined,
          image: h.logo,
        });
      });
    }

    // Search destinations
    if (category === 'all' || category === 'destinations') {
      const destinations = await prisma.destination.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { country: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
      });

      destinations.forEach(d => {
        results.push({
          id: d.id,
          type: 'destination',
          title: d.name,
          subtitle: d.country,
          description: d.description,
          url: `/destinations/${d.slug}`,
          image: d.imageUrl,
        });
      });
    }

    return NextResponse.json({
      results,
      total: results.length,
      query,
    });
  } catch (error) {
    console.error('Error in search:', error);
    return NextResponse.json({
      results: [],
      total: 0,
    });
  }
}

async function logSearch(query: string) {
  try {
    // Log to search analytics (you can create a SearchLog model)
    // For now, just console log
    console.log('Search query:', query);
  } catch (error) {
    console.error('Error logging search:', error);
  }
}
