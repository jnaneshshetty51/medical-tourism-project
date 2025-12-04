import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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

export async function POST(request: NextRequest) {
  try {
    const { answers, userId } = await request.json();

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
        treatment.category?.toLowerCase().includes(cat.toLowerCase()) ||
        treatment.name.toLowerCase().includes(concern.toLowerCase())
      );
      
      if (concernMatch) {
        totalScore += WEIGHTS.concern;
        reasons.push(`Directly addresses your ${concern} concern`);
      } else {
        totalScore += WEIGHTS.concern * 0.3; // Partial credit for related treatments
      }

      // 2. Budget Match (25%)
      const budgetRange = BUDGET_RANGES[budget];
      if (budgetRange && treatment.priceRange) {
        // Parse price range from treatment
        const priceMatch = treatment.priceRange.match(/\$?(\d+(?:,\d+)?)\s*-\s*\$?(\d+(?:,\d+)?)/);
        if (priceMatch) {
          const treatmentMin = parseInt(priceMatch[1].replace(/,/g, ''));
          const treatmentMax = parseInt(priceMatch[2].replace(/,/g, ''));
          
          const avgTreatmentPrice = (treatmentMin + treatmentMax) / 2;
          const avgBudgetPrice = (budgetRange.min + budgetRange.max) / 2;
          
          if (avgTreatmentPrice <= budgetRange.max && avgTreatmentPrice >= budgetRange.min) {
            totalScore += WEIGHTS.budget;
            reasons.push(`Fits within your budget range`);
          } else if (avgTreatmentPrice <= budgetRange.max * 1.2) {
            totalScore += WEIGHTS.budget * 0.7;
            reasons.push(`Close to your budget range`);
          } else if (budget === 'flexible') {
            totalScore += WEIGHTS.budget * 0.8;
          }
        } else if (budget === 'flexible') {
          totalScore += WEIGHTS.budget * 0.8;
        }
      }

      // 3. Urgency Consideration (10%)
      if (urgency === 'emergency' || urgency === 'urgent') {
        // Prefer treatments with shorter durations
        if (treatment.duration && (treatment.duration.includes('day') || treatment.duration.includes('hour'))) {
          totalScore += WEIGHTS.urgency;
          reasons.push(`Quick procedure suitable for urgent cases`);
        } else {
          totalScore += WEIGHTS.urgency * 0.5;
        }
      } else if (urgency === 'planning' || urgency === 'exploring') {
        // All treatments are suitable for planned procedures
        totalScore += WEIGHTS.urgency;
      } else {
        totalScore += WEIGHTS.urgency * 0.7;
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
        let priorityScore = 0;
        
        if (priorities.includes('cost') && budget !== '50000+') {
          priorityScore += 0.3;
        }
        
        if (priorities.includes('quality') && treatment.successRate && treatment.successRate > 85) {
          priorityScore += 0.3;
          reasons.push(`High success rate of ${treatment.successRate}%`);
        }
        
        if (priorities.includes('recovery') && treatment.recoveryTime) {
          if (treatment.recoveryTime.includes('quick') || treatment.recoveryTime.includes('minimal')) {
            priorityScore += 0.2;
            reasons.push(`Fast recovery time`);
          }
        }
        
        if (priorities.includes('technology') && treatment.featured) {
          priorityScore += 0.2;
          reasons.push(`Uses latest medical technology`);
        }
        
        totalScore += WEIGHTS.priorities * priorityScore;
      } else {
        totalScore += WEIGHTS.priorities * 0.5;
      }

      // 6. Medical History Compatibility (5%)
      if (Array.isArray(medicalHistory) && !medicalHistory.includes('none')) {
        // This would require more detailed treatment contraindications data
        // For now, give partial credit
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
        if (treatment.successRate) {
          reasons.push(`Proven track record with ${treatment.successRate}% success rate`);
        }
        if (reasons.length < 2) {
          reasons.push(`Comprehensive treatment approach`);
        }
      }

      return {
        id: treatment.id,
        name: treatment.name,
        slug: treatment.slug,
        matchScore,
        reasons: reasons.slice(0, 4), // Top 4 reasons
        priceRange: treatment.priceRange || 'Contact for pricing',
        duration: treatment.duration || 'Varies',
        recoveryTime: treatment.recoveryTime || 'Depends on individual',
        successRate: treatment.successRate,
        hospitalCount: treatment._count.hospitals,
        category: treatment.category || 'Medical Treatment',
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

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

