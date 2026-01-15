import { prisma } from '@medical-tourism-project/shared-utilities';

interface PerformanceWeights {
    responseTime: number; // 0-1
    acceptanceRate: number; // 0-1
    patientFeedback: number; // 0-1
    quoteQuality: number; // 0-1
}

const DEFAULT_WEIGHTS: PerformanceWeights = {
    responseTime: 0.25,
    acceptanceRate: 0.25,
    patientFeedback: 0.30,
    quoteQuality: 0.20,
};

/**
 * Calculate hospital performance metrics
 */
export async function calculateHospitalPerformance(
    hospitalId: string,
    period: '7d' | '30d' | '90d' | 'all' = '30d'
): Promise<void> {
    const now = new Date();
    let startDate: Date;

    switch (period) {
        case '7d':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
        case '30d':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
        case '90d':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
        case 'all':
        default:
            startDate = new Date(0);
            break;
    }

    // Get all assignments for this hospital in the period
    const assignments = await prisma.caseHospitalAssignment.findMany({
        where: {
            hospitalId,
            createdAt: { gte: startDate },
        },
        include: {
            case: {
                include: {
                    quotes: {
                        where: { hospitalId },
                    },
                    review: true,
                },
            },
        },
    });

    // Calculate response time metrics
    const respondedAssignments = assignments.filter(a => a.status !== 'PENDING');
    const responseTimes: number[] = [];

    respondedAssignments.forEach(assignment => {
        if (assignment.updatedAt && assignment.createdAt) {
            const responseTime = (assignment.updatedAt.getTime() - assignment.createdAt.getTime()) / (1000 * 60 * 60); // hours
            responseTimes.push(responseTime);
        }
    });

    const avgResponseTime = responseTimes.length > 0
        ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
        : 0;

    // Calculate response time score (lower is better, max 100)
    // Target: < 24 hours = 100, < 48 hours = 80, < 72 hours = 60, > 72 hours = 40
    let responseTimeScore = 0;
    if (avgResponseTime > 0) {
        if (avgResponseTime <= 24) responseTimeScore = 100;
        else if (avgResponseTime <= 48) responseTimeScore = 80;
        else if (avgResponseTime <= 72) responseTimeScore = 60;
        else responseTimeScore = Math.max(40, 100 - (avgResponseTime - 72) * 2);
    }

    // Calculate acceptance rate
    const totalAssignments = assignments.length;
    const acceptedAssignments = assignments.filter(a => a.status === 'APPROVED' || a.status === 'SUBMITTED').length;
    const rejectedAssignments = assignments.filter(a => a.status === 'REJECTED').length;
    const acceptanceRate = totalAssignments > 0
        ? (acceptedAssignments / totalAssignments) * 100
        : 0;
    const acceptanceRateScore = acceptanceRate; // Direct percentage

    // Calculate patient feedback metrics
    const reviews = assignments
        .map(a => a.case.review)
        .filter((r): r is NonNullable<typeof r> => r !== null && r !== undefined);

    const totalReviews = reviews.length;
    const avgRating = totalReviews > 0
        ? reviews.reduce((sum, r) => sum + (r?.ratingHospital || 0), 0) / totalReviews
        : 0;
    const avgHospitalRating = avgRating;
    const avgServiceRating = totalReviews > 0
        ? reviews.reduce((sum, r) => sum + (r?.ratingService || 0), 0) / totalReviews
        : 0;
    const recommendationRate = totalReviews > 0
        ? (reviews.filter(r => r?.wouldRecommend).length / totalReviews) * 100
        : 0;

    // Feedback score (0-100): 50% rating, 50% recommendation rate
    const feedbackScore = (avgRating / 5) * 50 + (recommendationRate / 100) * 50;

    // Calculate quote quality metrics
    const allQuotes = assignments.flatMap(a => a.case.quotes);
    const totalQuotes = allQuotes.length;
    const acceptedQuotes = allQuotes.filter(q => q.status === 'ACCEPTED').length;
    const quoteAcceptanceRate = totalQuotes > 0
        ? (acceptedQuotes / totalQuotes) * 100
        : 0;

    // Quote competitiveness (simplified - can be enhanced with price comparison)
    const quoteCompetitivenessScore = quoteAcceptanceRate; // Higher acceptance = more competitive

    // Calculate overall performance score
    const overallScore = (
        responseTimeScore * DEFAULT_WEIGHTS.responseTime +
        acceptanceRateScore * DEFAULT_WEIGHTS.acceptanceRate +
        feedbackScore * DEFAULT_WEIGHTS.patientFeedback +
        quoteCompetitivenessScore * DEFAULT_WEIGHTS.quoteQuality
    );

    // Determine performance tier
    let performanceTier = 'STANDARD';
    if (overallScore >= 85) performanceTier = 'PREMIUM';
    else if (overallScore >= 70) performanceTier = 'STANDARD';
    else if (overallScore >= 50) performanceTier = 'BASIC';
    else performanceTier = 'UNDER_REVIEW';

    // Update or create performance metrics
    await prisma.hospitalPerformanceMetrics.upsert({
        where: { hospitalId },
        create: {
            hospitalId,
            avgResponseTime,
            responseTimeScore,
            totalAssignments,
            acceptedAssignments,
            rejectedAssignments,
            acceptanceRate,
            acceptanceRateScore,
            totalReviews,
            avgRating,
            avgHospitalRating,
            avgServiceRating,
            recommendationRate,
            feedbackScore,
            totalQuotes,
            acceptedQuotes,
            quoteAcceptanceRate,
            avgQuoteCompetitiveness: quoteCompetitivenessScore,
            overallPerformanceScore: overallScore,
            performanceTier,
            calculationPeriod: period,
            lastCalculatedAt: new Date(),
        },
        update: {
            avgResponseTime,
            responseTimeScore,
            totalAssignments,
            acceptedAssignments,
            rejectedAssignments,
            acceptanceRate,
            acceptanceRateScore,
            totalReviews,
            avgRating,
            avgHospitalRating,
            avgServiceRating,
            recommendationRate,
            feedbackScore,
            totalQuotes,
            acceptedQuotes,
            quoteAcceptanceRate,
            avgQuoteCompetitiveness: quoteCompetitivenessScore,
            overallPerformanceScore: overallScore,
            performanceTier,
            calculationPeriod: period,
            lastCalculatedAt: new Date(),
        },
    });
}

/**
 * Get hospitals ranked by performance for case assignment
 */
export async function getRankedHospitalsForCase(
    caseData: {
        treatmentType?: string | null;
        destinationCity?: string | null;
        destinationCountry?: string | null;
    },
    limit: number = 10
): Promise<Array<{
    hospital: any;
    performanceScore: number;
    rank: number;
    reasons: string[];
}>> {
    // Find hospitals matching case criteria
    const where: any = {
        isPartner: true, // Only partner hospitals
    };

    if (caseData.destinationCity) {
        where.city = caseData.destinationCity;
    }

    const hospitals = await prisma.hospital.findMany({
        where,
        include: {
            performanceMetrics: true,
            _count: {
                select: {
                    caseAssignments: true,
                    quotes: true,
                },
            },
        },
    });

    // Rank hospitals by performance
    const ranked = hospitals
        .map(hospital => {
            const metrics = hospital.performanceMetrics;
            const score = metrics?.overallPerformanceScore || 50; // Default score for hospitals without metrics

            const reasons: string[] = [];
            if (metrics) {
                if (metrics.overallPerformanceScore >= 85) {
                    reasons.push('Premium performance tier');
                }
                if (metrics.responseTimeScore >= 80) {
                    reasons.push('Fast response time');
                }
                if (metrics.acceptanceRate >= 80) {
                    reasons.push('High acceptance rate');
                }
                if (metrics.feedbackScore >= 80) {
                    reasons.push('Excellent patient feedback');
                }
                if (metrics.quoteAcceptanceRate >= 70) {
                    reasons.push('Competitive quotes');
                }
            } else {
                reasons.push('New hospital - performance metrics pending');
            }

            return {
                hospital,
                performanceScore: score,
                reasons,
            };
        })
        .sort((a, b) => b.performanceScore - a.performanceScore)
        .slice(0, limit)
        .map((item, index) => ({
            ...item,
            rank: index + 1,
        }));

    return ranked;
}

/**
 * Calculate performance for all hospitals
 */
export async function recalculateAllHospitalPerformance(period: '7d' | '30d' | '90d' | 'all' = '30d'): Promise<void> {
    const hospitals = await prisma.hospital.findMany({
        where: { isPartner: true },
        select: { id: true },
    });

    for (const hospital of hospitals) {
        await calculateHospitalPerformance(hospital.id, period);
    }
}

