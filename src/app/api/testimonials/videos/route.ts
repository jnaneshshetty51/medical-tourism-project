import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const treatmentType = searchParams.get('treatment');
    const country = searchParams.get('country');
    const featured = searchParams.get('featured');

    const where: any = {
      status: 'APPROVED', isVerified: true, consentGiven: true, publishedAt: { lte: new Date() },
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
      select: {
        id: true, patientName: true, patientCountry: true, videoUrl: true, videoThumbnail: true,
        videoDuration: true, videoTitle: true, videoDescription: true, treatmentType: true,
        treatmentCategory: true, hospitalName: true, hospitalCity: true, treatmentDate: true,
        overallRating: true, isVerified: true, featured: true, views: true, likes: true,
      },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      testimonials,
      count: testimonials.length,
    });
  } catch (error) {
    console.error('Error fetching video testimonials:', error);
    return NextResponse.json(
      { error: 'Failed to fetch testimonials' },
      { status: 500 }
    );
  }
}

