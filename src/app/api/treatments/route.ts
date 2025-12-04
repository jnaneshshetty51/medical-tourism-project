import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const treatments = await prisma.treatment.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        tagline: true,
        overview: true,
        priceRange: true,
        duration: true,
        recoveryTime: true,
        successRate: true,
        category: true,
        procedures: true,
        benefits: true,
        risks: true,
        eligibility: true,
        featured: true,
        _count: {
          select: {
            hospitals: true,
          },
        },
      },
      orderBy: [
        { featured: 'desc' },
        { name: 'asc' },
      ],
    });

    // Transform the data to include hospitalCount
    const transformedTreatments = treatments.map(treatment => ({
      ...treatment,
      hospitalCount: treatment._count.hospitals,
      _count: undefined, // Remove the _count field
    }));

    return NextResponse.json({
      success: true,
      treatments: transformedTreatments,
      count: transformedTreatments.length,
    });
  } catch (error) {
    console.error('Error fetching treatments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch treatments' },
      { status: 500 }
    );
  }
}

