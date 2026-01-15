import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET() {
  try {
    const treatments = await prisma.treatment.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        tagline: true,
        overview: true,
        procedures: true,
        _count: {
          select: {
            hospitals: true,
          },
        },
      },
      orderBy: [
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

