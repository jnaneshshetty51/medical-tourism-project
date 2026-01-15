import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quality/testimonials/[id] - Get testimonial by ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const testimonial = await prisma.testimonial.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!testimonial) {
      return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 });
    }

    // Parse JSON fields
    const testimonialData = {
      ...testimonial,
      photos: testimonial.photos ? JSON.parse(testimonial.photos) : [],
    };

    // Increment view count
    await prisma.testimonial.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json({ testimonial: testimonialData });
  } catch (error) {
    console.error('Error fetching testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to fetch testimonial' },
      { status: 500 }
    );
  }
}

// PUT /api/hospital/quality/testimonials/[id] - Update testimonial status
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const data = await request.json();

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify testimonial belongs to hospital
    const existingTestimonial = await prisma.testimonial.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!existingTestimonial) {
      return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 });
    }

    const { status, isVerified, isFeatured, hospitalResponse } = data;

    const updates: any = {};

    if (status) {
      updates.status = status;
      if (status === 'PUBLISHED' && !existingTestimonial.publishedAt) {
        updates.publishedAt = new Date();
      }
    }

    if (isVerified !== undefined) {
      updates.isVerified = isVerified;
      if (isVerified && !existingTestimonial.verifiedAt) {
        updates.verifiedAt = new Date();
        updates.verifiedBy = session.user.id;
      }
    }

    if (isFeatured !== undefined) {
      updates.isFeatured = isFeatured;
    }

    if (hospitalResponse !== undefined) {
      // Store response in notes field or create a separate field
      // For now, we'll use notes to store the response
      updates.notes = hospitalResponse;
    }

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: updates,
    });

    // Parse JSON fields for response
    const testimonialData = {
      ...testimonial,
      photos: testimonial.photos ? JSON.parse(testimonial.photos) : [],
      hospitalResponse: testimonial.notes, // Map notes to hospitalResponse for API response
    };

    return NextResponse.json({ testimonial: testimonialData });
  } catch (error) {
    console.error('Error updating testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to update testimonial' },
      { status: 500 }
    );
  }
}
