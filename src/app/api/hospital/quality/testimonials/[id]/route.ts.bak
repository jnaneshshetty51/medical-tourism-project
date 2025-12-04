import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    const { status, isVerified, isFeatured } = data;

    const updates: any = {};

    if (status) {
      updates.status = status;
      if (status === 'PUBLISHED' && !updates.publishedAt) {
        updates.publishedAt = new Date();
      }
    }

    if (isVerified !== undefined) {
      updates.isVerified = isVerified;
      if (isVerified) {
        updates.verifiedAt = new Date();
        updates.verifiedBy = session.user.id;
      }
    }

    if (isFeatured !== undefined) {
      updates.isFeatured = isFeatured;
    }

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: updates,
    });

    return NextResponse.json({ testimonial });
  } catch (error) {
    console.error('Error updating testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to update testimonial' },
      { status: 500 }
    );
  }
}

