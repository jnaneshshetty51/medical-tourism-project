import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

// Levenshtein distance for fuzzy matching
function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}

// Find spelling correction
function findCorrection(query: string, allTerms: string[]): string {
  const queryLower = query.toLowerCase();
  const words = queryLower.split(' ');

  for (const word of words) {
    if (word.length < 4) continue; // Skip short words

    const closestMatches = allTerms
      .filter(term => Math.abs(term.length - word.length) <= 2)
      .map(term => ({
        term,
        distance: levenshteinDistance(word, term.toLowerCase()),
      }))
      .filter(match => match.distance > 0 && match.distance <= 2)
      .sort((a, b) => a.distance - b.distance);

    if (closestMatches.length > 0 && closestMatches[0].distance <= 2) {
      return query.toLowerCase().replace(word, closestMatches[0].term);
    }
  }

  return '';
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category') || 'all';

    if (!query || query.length < 2) {
      return NextResponse.json({
        suggestions: [],
        results: [],
      });
    }

    const queryLower = query.toLowerCase();

    // Fetch data based on category
    const [treatments, hospitals, destinations] = await Promise.all([
      category === 'all' || category === 'treatments' ? prisma.treatment.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { tagline: { contains: query } },
            { overview: { contains: query } },
          ],
        },
        take: 5,
        select: {
          id: true,
          name: true,
          slug: true,
          tagline: true,
          overview: true,
        },
      }) : Promise.resolve([]),

      category === 'all' || category === 'hospitals' ? prisma.hospital.findMany({
        where: {
          verifiedAt: { not: null },
          OR: [
            { name: { contains: query } },
            { city: { contains: query } },
            { specialties: { contains: query } },
          ],
        },
        take: 5,
        select: {
          id: true,
          name: true,
          slug: true,
          city: true,
          specialties: true,
        },
      }) : Promise.resolve([]),

      category === 'all' || category === 'destinations' ? prisma.destination.findMany({
        where: {
          verifiedAt: { not: null },
          OR: [
            { name: { contains: query } },
            { tagline: { contains: query } },
            { overview: { contains: query } },
          ],
        },
        take: 5,
        select: {
          id: true,
          name: true,
          slug: true,
          tagline: true,
          overview: true,
        },
      }) : Promise.resolve([]),
    ]);

    // Generate suggestions
    const suggestions: any[] = [];

    treatments.forEach(t => {
      suggestions.push({
        text: t.name,
        type: 'treatment',
        category: t.tagline || '',
      });
    });

    hospitals.forEach(h => {
      suggestions.push({
        text: h.name,
        type: 'hospital',
        category: h.city,
      });
    });

    destinations.forEach(d => {
      suggestions.push({
        text: d.name,
        type: 'destination',
        category: d.tagline || '',
      });
    });

    // Generate results with relevance scoring
    const results: any[] = [];

    treatments.forEach(t => {
      const nameMatch = t.name.toLowerCase().includes(queryLower);
      const taglineMatch = t.tagline?.toLowerCase().includes(queryLower);
      const relevance = nameMatch ? 100 : taglineMatch ? 80 : 60;

      results.push({
        id: t.id,
        type: 'treatment',
        title: t.name,
        subtitle: t.tagline || '',
        description: t.overview?.substring(0, 100),
        url: `/treatments/${t.slug}`,
        category: undefined,
        relevance,
      });
    });

    hospitals.forEach(h => {
      const nameMatch = h.name.toLowerCase().includes(queryLower);
      const cityMatch = h.city?.toLowerCase().includes(queryLower);
      const relevance = nameMatch ? 100 : cityMatch ? 80 : 60;

      results.push({
        id: h.id,
        type: 'hospital',
        title: h.name,
        subtitle: h.city,
        description: h.specialties?.substring(0, 100),
        url: `/hospitals/${h.slug}`,
        category: undefined,
        relevance,
      });
    });

    destinations.forEach(d => {
      const nameMatch = d.name.toLowerCase().includes(queryLower);
      const relevance = nameMatch ? 100 : 60;

      results.push({
        id: d.id,
        type: 'destination',
        title: d.name,
        subtitle: d.tagline || '',
        description: d.overview?.substring(0, 100),
        url: `/destinations/${d.slug}`,
        relevance,
      });
    });

    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);

    // Find spelling correction
    const allTerms = [
      ...treatments.map(t => t.name),
      ...hospitals.map(h => h.name),
      ...destinations.map(d => d.name),
    ].map(term => term.toLowerCase());

    const correction = findCorrection(query, allTerms);

    return NextResponse.json({
      suggestions: suggestions.slice(0, 8),
      results: results.slice(0, 10),
      correction: correction && correction !== queryLower ? correction : '',
    });
  } catch (error) {
    console.error('Error in search suggest:', error);
    return NextResponse.json({
      suggestions: [],
      results: [],
    });
  }
}

