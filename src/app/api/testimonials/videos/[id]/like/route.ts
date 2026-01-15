import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const testimonial = await prisma.videoTestimonial.update({
      where: { id },
      data: {
        likes: {
          increment: 1,
        },
      },
    });

    return NextResponse.json({
      success: true,
      likes: testimonial.likes,
    });
  } catch (error) {
    console.error('Error liking testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to like testimonial' },
      { status: 500 }
    );
  }
}

