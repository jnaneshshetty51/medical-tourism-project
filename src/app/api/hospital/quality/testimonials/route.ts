import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quality/testimonials - Get testimonials
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (status) where.status = status;

    const testimonials = await prisma.testimonial.findMany({
      where,
      orderBy: [
        { isFeatured: 'desc' },
        { rating: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    // Parse JSON fields
    const testimonialsWithParsed = testimonials.map((t) => ({
      ...t,
      photos: t.photos ? JSON.parse(t.photos) : [],
    }));

    // Calculate summary stats
    const avgRating =
      testimonials.length > 0
        ? testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length
        : 0;

    const published = testimonials.filter((t) => t.status === 'PUBLISHED').length;
    const pending = testimonials.filter((t) => t.status === 'PENDING').length;

    return NextResponse.json({
      testimonials: testimonialsWithParsed,
      summary: {
        total: testimonials.length,
        published,
        pending,
        avgRating,
      },
    });
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    return NextResponse.json(
      { error: 'Failed to fetch testimonials' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/quality/testimonials - Create testimonial
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();

    const {
      patientId,
      patientName,
      patientCountry,
      patientAge,
      title,
      content,
      rating,
      treatmentType,
      treatmentDate,
      photos,
      videoUrl,
      hasPhotoConsent,
      hasVideoConsent,
      isFeatured,
    } = data;

    if (!patientName || !content || rating === undefined || !treatmentType) {
      return NextResponse.json(
        { error: 'Patient name, content, rating, and treatment type are required' },
        { status: 400 }
      );
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        patientId,
        patientName,
        patientCountry,
        patientAge,
        title,
        content,
        rating,
        treatmentType,
        treatmentDate: treatmentDate ? new Date(treatmentDate) : null,
        photos: photos ? JSON.stringify(photos) : null,
        videoUrl,
        hasPhotoConsent: hasPhotoConsent || false,
        hasVideoConsent: hasVideoConsent || false,
        isFeatured: isFeatured || false,
      },
    });

    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (error) {
    console.error('Error creating testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to create testimonial' },
      { status: 500 }
    );
  }
}

