import { prisma } from '@medical-tourism-project/shared-utilities';

interface CaseData {
  patientId: string;
  treatmentType?: string | null;
  destinationCity?: string | null;
  medicalInfo?: string | null;
}

interface DuplicateMatch {
  caseId: string;
  score: number;
  reasons: string[];
}

/**
 * Calculate similarity score between two cases (0-100)
 * Higher score = more similar
 */
export function calculateSimilarityScore(
  case1: { treatmentType?: string | null; destinationCity?: string | null; medicalInfo?: string | null },
  case2: { treatmentType?: string | null; destinationCity?: string | null; medicalInfo?: string | null }
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const maxScore = 100;

  // Treatment type match (40 points)
  if (case1.treatmentType && case2.treatmentType) {
    const treatment1 = case1.treatmentType.toLowerCase().trim();
    const treatment2 = case2.treatmentType.toLowerCase().trim();
    
    if (treatment1 === treatment2) {
      score += 40;
      reasons.push('Same treatment type');
    } else if (treatment1.includes(treatment2) || treatment2.includes(treatment1)) {
      score += 30;
      reasons.push('Similar treatment type');
    }
  }

  // Destination match (20 points)
  if (case1.destinationCity && case2.destinationCity) {
    const dest1 = case1.destinationCity.toLowerCase().trim();
    const dest2 = case2.destinationCity.toLowerCase().trim();
    
    if (dest1 === dest2) {
      score += 20;
      reasons.push('Same destination');
    }
  }

  // Medical info similarity (40 points)
  if (case1.medicalInfo && case2.medicalInfo) {
    try {
      const info1 = JSON.parse(case1.medicalInfo);
      const info2 = JSON.parse(case2.medicalInfo);
      
      // Check diagnosis similarity
      if (info1.diagnosis && info2.diagnosis) {
        const diag1 = info1.diagnosis.toLowerCase().trim();
        const diag2 = info2.diagnosis.toLowerCase().trim();
        
        if (diag1 === diag2) {
          score += 25;
          reasons.push('Same diagnosis');
        } else if (diag1.includes(diag2) || diag2.includes(diag1)) {
          score += 15;
          reasons.push('Similar diagnosis');
        }
      }

      // Check duration similarity
      if (info1.duration && info2.duration) {
        const dur1 = info1.duration.toLowerCase().trim();
        const dur2 = info2.duration.toLowerCase().trim();
        
        if (dur1 === dur2) {
          score += 10;
          reasons.push('Same duration');
        }
      }

      // Check travel timing similarity
      if (info1.travelTiming && info2.travelTiming) {
        const timing1 = info1.travelTiming.toLowerCase().trim();
        const timing2 = info2.travelTiming.toLowerCase().trim();
        
        if (timing1 === timing2) {
          score += 5;
          reasons.push('Same travel timing');
        }
      }
    } catch (e) {
      // If JSON parsing fails, skip medical info comparison
    }
  }

  return { score, reasons };
}

/**
 * Detect potential duplicate cases for a given case
 * Returns cases with similarity score >= threshold
 */
export async function detectDuplicateCases(
  caseData: CaseData,
  threshold: number = 60,
  timeWindowDays: number = 30
): Promise<DuplicateMatch[]> {
  const timeWindow = new Date();
  timeWindow.setDate(timeWindow.getDate() - timeWindowDays);

  // Find recent cases from the same patient
  const recentCases = await prisma.case.findMany({
    where: {
      patientId: caseData.patientId,
      createdAt: {
        gte: timeWindow,
      },
      // Exclude already merged/closed duplicates
      isDuplicate: false,
      status: {
        notIn: ['CLOSED', 'COMPLETED'],
      },
    },
    select: {
      id: true,
      treatmentType: true,
      destinationCity: true,
      medicalInfo: true,
      createdAt: true,
      status: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const matches: DuplicateMatch[] = [];

  for (const recentCase of recentCases) {
    const similarity = calculateSimilarityScore(
      {
        treatmentType: caseData.treatmentType,
        destinationCity: caseData.destinationCity,
        medicalInfo: caseData.medicalInfo,
      },
      {
        treatmentType: recentCase.treatmentType,
        destinationCity: recentCase.destinationCity,
        medicalInfo: recentCase.medicalInfo,
      }
    );

    if (similarity.score >= threshold) {
      matches.push({
        caseId: recentCase.id,
        score: similarity.score,
        reasons: similarity.reasons,
      });
    }
  }

  // Sort by score descending
  matches.sort((a, b) => b.score - a.score);

  return matches;
}

/**
 * Check if a case should be flagged as duplicate
 */
export async function shouldFlagAsDuplicate(
  caseData: CaseData,
  threshold: number = 70
): Promise<{ isDuplicate: boolean; originalCaseId?: string; score?: number; reason?: string }> {
  const matches = await detectDuplicateCases(caseData, threshold);

  if (matches.length > 0) {
    const bestMatch = matches[0];
    return {
      isDuplicate: true,
      originalCaseId: bestMatch.caseId,
      score: bestMatch.score,
      reason: bestMatch.reasons.join(', '),
    };
  }

  return { isDuplicate: false };
}

