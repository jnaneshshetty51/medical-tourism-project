import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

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
            { name: { contains: query } },
            { tagline: { contains: query } },
            { overview: { contains: query } },
          ],
        },
        take: limit,
      });

      treatments.forEach(t => {
        results.push({
          id: t.id,
          type: 'treatment',
          title: t.name,
          subtitle: t.tagline || '',
          description: t.overview || '',
          url: `/treatments/${t.slug}`,
          category: undefined,
          image: t.heroImage || undefined,
        });
      });
    }

    // Search hospitals
    if (category === 'all' || category === 'hospitals') {
      const hospitals = await prisma.hospital.findMany({
        where: {
          verifiedAt: { not: null },
          OR: [
            { name: { contains: query } },
            { city: { contains: query } },
            { specialties: { contains: query } },
            { overview: { contains: query } },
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
          description: h.overview || '',
          url: `/hospitals/${h.slug}`,
          category: undefined,
          image: h.heroImage || undefined,
        });
      });
    }

    // Search destinations
    if (category === 'all' || category === 'destinations') {
      const destinations = await prisma.destination.findMany({
        where: {
          verifiedAt: { not: null },
          OR: [
            { name: { contains: query } },
            { tagline: { contains: query } },
            { overview: { contains: query } },
          ],
        },
        take: limit,
      });

      destinations.forEach(d => {
        results.push({
          id: d.id,
          type: 'destination',
          title: d.name,
          subtitle: d.tagline || '',
          description: d.overview || '',
          url: `/destinations/${d.slug}`,
          image: d.heroImage || undefined,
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
