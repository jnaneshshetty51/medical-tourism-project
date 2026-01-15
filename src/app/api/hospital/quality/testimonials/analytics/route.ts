import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quality/testimonials/analytics - Get testimonial analytics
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
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const treatmentType = searchParams.get('treatmentType');

    // Build where clause
    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    if (treatmentType) {
      where.treatmentType = treatmentType;
    }

    const testimonials = await prisma.testimonial.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    // Calculate analytics
    const totalTestimonials = testimonials.length;
    const averageRating =
      testimonials.length > 0
        ? testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length
        : 0;

    // Rating distribution
    const ratingDistribution = [1, 2, 3, 4, 5].map((rating) => ({
      rating,
      count: testimonials.filter((t) => Math.round(t.rating) === rating).length,
    }));

    // Status breakdown
    const statusBreakdown = [
      'PENDING',
      'APPROVED',
      'REJECTED',
      'PUBLISHED',
    ].map((status) => ({
      status,
      count: testimonials.filter((t) => t.status === status).length,
    }));

    // Treatment type breakdown
    const treatmentTypeMap = new Map<string, { count: number; totalRating: number }>();
    testimonials.forEach((t) => {
      const existing = treatmentTypeMap.get(t.treatmentType) || { count: 0, totalRating: 0 };
      treatmentTypeMap.set(t.treatmentType, {
        count: existing.count + 1,
        totalRating: existing.totalRating + t.rating,
      });
    });

    const treatmentTypeBreakdown = Array.from(treatmentTypeMap.entries()).map(
      ([treatmentType, data]) => ({
        treatmentType,
        count: data.count,
        averageRating: data.totalRating / data.count,
      })
    );

    // Monthly trend (last 12 months)
    const monthlyTrend: { [key: string]: { count: number; totalRating: number } } = {};
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyTrend[monthKey] = { count: 0, totalRating: 0 };
    }

    testimonials.forEach((t) => {
      const date = new Date(t.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyTrend[monthKey]) {
        monthlyTrend[monthKey].count++;
        monthlyTrend[monthKey].totalRating += t.rating;
      }
    });

    const monthlyTrendArray = Object.entries(monthlyTrend).map(([month, data]) => ({
      month,
      count: data.count,
      averageRating: data.count > 0 ? data.totalRating / data.count : 0,
    }));

    // Engagement metrics
    const totalViews = testimonials.reduce((sum, t) => sum + t.viewCount, 0);
    const totalHelpful = testimonials.reduce((sum, t) => sum + t.helpfulCount, 0);
    const featuredCount = testimonials.filter((t) => t.isFeatured).length;

    return NextResponse.json({
      totalTestimonials,
      averageRating,
      ratingDistribution,
      statusBreakdown,
      treatmentTypeBreakdown,
      monthlyTrend: monthlyTrendArray,
      engagementMetrics: {
        totalViews,
        totalHelpful,
        featuredCount,
      },
    });
  } catch (error) {
    console.error('Error fetching testimonial analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch testimonial analytics' },
      { status: 500 }
    );
  }
}
