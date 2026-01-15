import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'APPROVED';
    const treatmentType = searchParams.get('treatment');
    const country = searchParams.get('country');
    const featured = searchParams.get('featured');

    const where: any = {
      status,
    };

    if (treatmentType && treatmentType !== 'All Treatments') {
      where.OR = [
        { treatmentType: { contains: treatmentType } },
        { treatmentCategory: treatmentType },
      ];
    }

    if (country && country !== 'All Countries') {
      where.patientCountry = country;
    }

    if (featured === 'true') {
      where.featured = true;
    }

    const testimonials = await prisma.videoTestimonial.findMany({
      where,
      orderBy: [
        { featured: 'desc' },
        { displayOrder: 'asc' },
        { overallRating: 'desc' },
        { publishedAt: 'desc' },
      ],
      take: 50,
    });

    // Parse JSON fields
    const parsed = testimonials.map(t => ({
      ...t,
      beforePhotos: t.beforePhotos ? JSON.parse(t.beforePhotos) : [],
      afterPhotos: t.afterPhotos ? JSON.parse(t.afterPhotos) : [],
      tags: t.tags ? JSON.parse(t.tags) : [],
    }));

    return NextResponse.json({
      success: true,
      testimonials: parsed,
      count: parsed.length,
    });
  } catch (error) {
    console.error('Error fetching video testimonials:', error);
    return NextResponse.json(
      { error: 'Failed to fetch testimonials' },
      { status: 500 }
    );
  }
}

