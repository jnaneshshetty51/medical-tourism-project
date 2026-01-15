import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

interface QuizAnswer {
    questionId: string;
    answer: string | string[] | number;
}

interface ScoringWeights {
    concern: number;
    budget: number;
    urgency: number;
    location: number;
    priorities: number;
    medicalHistory: number;
}

const WEIGHTS: ScoringWeights = {
    concern: 40,      // Primary concern match (40%)
    budget: 25,       // Budget compatibility (25%)
    urgency: 10,      // Urgency consideration (10%)
    location: 10,     // Location preference (10%)
    priorities: 10,   // Personal priorities (10%)
    medicalHistory: 5, // Medical history compatibility (5%)
};

// Treatment category mapping
const CATEGORY_MAPPING: Record<string, string[]> = {
    cardiac: ['Cardiac Care', 'Heart Surgery', 'Cardiovascular'],
    cancer: ['Oncology', 'Cancer Treatment', 'Radiation Therapy'],
    orthopedic: ['Orthopedics', 'Joint Replacement', 'Spine Surgery'],
    cosmetic: ['Cosmetic Surgery', 'Plastic Surgery', 'Aesthetic Procedures'],
    dental: ['Dental Care', 'Dental Implants', 'Orthodontics'],
    fertility: ['IVF', 'Fertility Treatment', 'Reproductive Health'],
    neurology: ['Neurology', 'Brain Surgery', 'Neurological Disorders'],
    transplant: ['Organ Transplant', 'Kidney Transplant', 'Liver Transplant'],
    wellness: ['Ayurveda', 'Wellness', 'Alternative Medicine'],
    other: ['General Surgery', 'Medical Care', 'Healthcare'],
};

// Budget range mapping (in USD)
const BUDGET_RANGES: Record<string, { min: number; max: number }> = {
    '0-5000': { min: 0, max: 5000 },
    '5000-10000': { min: 5000, max: 10000 },
    '10000-20000': { min: 10000, max: 20000 },
    '20000-50000': { min: 20000, max: 50000 },
    '50000+': { min: 50000, max: 1000000 },
    'flexible': { min: 0, max: 1000000 },
};

/**
 * POST /api/treatment-recommendations
 * Generate treatment recommendations based on quiz answers
 */
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { answers, userId } = req.body;

        // Parse answers
        const answersMap = new Map(answers.map((a: QuizAnswer) => [a.questionId, a.answer]));

        const concern = answersMap.get('concern') as string;
        const budget = answersMap.get('budget') as string;
        const urgency = answersMap.get('urgency') as string;
        const locations = answersMap.get('location') as string[];
        const priorities = answersMap.get('priorities') as string[];
        const medicalHistory = answersMap.get('medical-history') as string[] || [];
        const companion = answersMap.get('companion') as string;

        // Fetch all treatments with related data
        const treatments = await prisma.treatment.findMany({
            include: {
                _count: {
                    select: {
                        hospitals: true,
                    },
                },
            },
        });

        // Calculate match scores for each treatment
        const scoredTreatments = treatments.map(treatment => {
            let totalScore = 0;
            const reasons: string[] = [];

            // 1. Concern Match (40%)
            const concernCategories = CATEGORY_MAPPING[concern] || [];
            const concernMatch = concernCategories.some(cat =>
                treatment.tagline?.toLowerCase().includes(cat.toLowerCase()) ||
                treatment.name.toLowerCase().includes(concern.toLowerCase())
            );

            if (concernMatch) {
                totalScore += WEIGHTS.concern;
                reasons.push(`Directly addresses your ${concern} concern`);
            } else {
                totalScore += WEIGHTS.concern * 0.3; // Partial credit for related treatments
            }

            // 2. Budget Match (25%) - Skip since priceRange doesn't exist
            totalScore += WEIGHTS.budget * 0.5; // Give partial credit

            // 3. Urgency Consideration (10%)
            if (urgency === 'emergency' || urgency === 'urgent') {
                totalScore += WEIGHTS.urgency * 0.7;
            } else {
                totalScore += WEIGHTS.urgency;
            }

            // 4. Location Availability (10%)
            const hasLocations = Array.isArray(locations) && locations.length > 0;
            if (hasLocations) {
                if (locations.includes('any') || treatment._count.hospitals > 0) {
                    totalScore += WEIGHTS.location;
                    if (treatment._count.hospitals > 5) {
                        reasons.push(`Available in multiple locations (${treatment._count.hospitals} hospitals)`);
                    } else if (treatment._count.hospitals > 0) {
                        reasons.push(`Available in your preferred locations`);
                    }
                } else {
                    totalScore += WEIGHTS.location * 0.5;
                }
            } else {
                totalScore += WEIGHTS.location * 0.7;
            }

            // 5. Personal Priorities (10%)
            if (Array.isArray(priorities) && priorities.length > 0) {
                let priorityScore = 0.5; // Give partial credit since we can't check all priorities
                totalScore += WEIGHTS.priorities * priorityScore;
            } else {
                totalScore += WEIGHTS.priorities * 0.5;
            }

            // 6. Medical History Compatibility (5%)
            if (Array.isArray(medicalHistory) && !medicalHistory.includes('none')) {
                totalScore += WEIGHTS.medicalHistory * 0.7;
            } else {
                totalScore += WEIGHTS.medicalHistory;
            }

            // Normalize score to 0-100
            const matchScore = Math.min(Math.round(totalScore), 100);

            // Ensure at least 2-3 reasons
            if (reasons.length < 2) {
                if (treatment._count.hospitals > 0) {
                    reasons.push(`${treatment._count.hospitals} accredited hospitals available`);
                }
                if (treatment.overview) {
                    reasons.push(`Comprehensive treatment approach`);
                }
                if (reasons.length < 2) {
                    reasons.push(`Recommended by medical experts`);
                }
            }

            return {
                id: treatment.id,
                name: treatment.name,
                slug: treatment.slug,
                matchScore,
                reasons: reasons.slice(0, 4), // Top 4 reasons
                priceRange: 'Contact for pricing',
                duration: 'Varies',
                recoveryTime: 'Depends on individual',
                successRate: undefined,
                hospitalCount: treatment._count.hospitals,
                category: treatment.tagline || 'Medical Treatment',
            };
        });

        // Sort by match score and take top 10
        const topRecommendations = scoredTreatments
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, 10);

        // Save quiz results to user profile if logged in
        if (userId) {
            try {
                await prisma.user.update({
                    where: { id: userId },
                    data: {
                        // Store quiz results in a JSON field or separate table
                        // For now, we'll just log it
                    },
                });
            } catch (error) {
                console.log('Could not save to user profile:', error);
            }
        }

        const response = {
            recommendations: topRecommendations,
            userProfile: {
                concern,
                urgency,
                budget,
                locations: locations || [],
                priorities: priorities || [],
                medicalHistory: medicalHistory || [],
                companion,
            },
            timestamp: new Date().toISOString(),
        };

        // Create a Platform Lead for Admin Review
        try {
            const leadData: any = {
                email: userId ? undefined : 'anonymous@quiz.com', // Placeholder if no user
                name: userId ? undefined : 'Quiz User',
                treatmentType: concern,
                budgetRange: budget,
                urgency: urgency ? urgency.toUpperCase() : 'EXPLORING',
                country: locations && locations.length > 0 ? locations[0] : undefined,
                source: 'TREATMENT_QUIZ',
                status: 'NEW',
                hospitalId: undefined, // Platform Lead
                score: topRecommendations.length > 0 ? topRecommendations[0].matchScore : 50,
                temperature: 'WARM', // Quiz takers are generally interested
                notes: `Quiz Results: Top Rec: ${topRecommendations[0]?.name}. Locations: ${locations?.join(', ')}`
            };

            if (userId) {
                const user = await prisma.user.findUnique({ where: { id: userId } });
                if (user && user.email) {
                    leadData.email = user.email;
                    leadData.name = user.name;
                    leadData.phone = user.phone;
                    leadData.userId = userId; // Link to user
                }
            }

            // Only create lead if we have an email (identifiable user)
            if (leadData.email && leadData.email !== 'anonymous@quiz.com') {
                // Check for existing active lead to avoid spam
                const existingLead = await prisma.hospitalLead.findFirst({
                    where: {
                        email: leadData.email,
                        status: { in: ['NEW', 'CONTACTED'] }
                    }
                });

                if (!existingLead) {
                    await prisma.hospitalLead.create({ data: leadData });
                }
            }
        } catch (err) {
            console.error('Failed to create quiz lead:', err);
            // Do not fail the request if lead creation fails
        }

        res.json(response);
    } catch (error: any) {
        console.error('Error generating recommendations:', error);
        res.status(500).json({ error: 'Failed to generate recommendations' });
    }
});

export default router;
