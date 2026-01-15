import { prisma } from '@medical-tourism-project/shared-utilities';

export interface CaseEligibilityReview {
    caseId: string;
    isEligible: boolean;
    reason: string;
    reviewedBy: string;
    riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    flags?: string[];
}

export interface MedicalOpinionReview {
    opinionId: string;
    status: 'APPROVED' | 'REJECTED' | 'NEEDS_REVISION';
    reviewNotes?: string;
    reviewedBy: string;
}

export interface RiskAssessment {
    caseId: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    riskFactors: string[];
    recommendedAction: string;
    assessedBy: string;
}

export class MedicalOversightService {
    /**
     * Review and approve/reject case eligibility
     */
    async reviewCaseEligibility(
        caseId: string,
        isEligible: boolean,
        reason: string,
        reviewedBy: string,
        riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
        flags?: string[]
    ): Promise<CaseEligibilityReview> {
        const caseData = await prisma.case.findUnique({
            where: { id: caseId },
        });

        if (!caseData) {
            throw new Error('Case not found');
        }

        // Update case status based on eligibility
        const newStatus = isEligible ? 'ELIGIBLE' : 'REJECTED';

        await prisma.case.update({
            where: { id: caseId },
            data: {
                status: newStatus,
                internalNotes: `Eligibility Review: ${reason}\nReviewed by: ${reviewedBy}\nRisk Level: ${riskLevel || 'N/A'}\nFlags: ${flags?.join(', ') || 'None'}`,
            },
        });

        // Create eligibility review record
        const review = await prisma.caseEligibilityReview.create({
            data: {
                caseId,
                isEligible,
                reason,
                reviewedBy,
                riskLevel: riskLevel || 'LOW',
                flags: flags ? JSON.stringify(flags) : null,
            },
        });

        return {
            caseId,
            isEligible,
            reason,
            reviewedBy,
            riskLevel: riskLevel || 'LOW',
            flags,
        };
    }

    /**
     * Review medical opinions (high level review)
     */
    async reviewMedicalOpinion(
        opinionId: string,
        status: 'APPROVED' | 'REJECTED' | 'NEEDS_REVISION',
        reviewNotes: string,
        reviewedBy: string
    ): Promise<MedicalOpinionReview> {
        const opinion = await prisma.medicalOpinion.findUnique({
            where: { id: opinionId },
        });

        if (!opinion) {
            throw new Error('Medical opinion not found');
        }

        // Update opinion status
        await prisma.medicalOpinion.update({
            where: { id: opinionId },
            data: {
                status,
                reviewNotes,
                reviewedBy,
                reviewedAt: new Date(),
            },
        });

        return {
            opinionId,
            status,
            reviewNotes,
            reviewedBy,
        };
    }

    /**
     * Flag risky cases
     */
    async flagRiskyCase(
        caseId: string,
        riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
        riskFactors: string[],
        flaggedBy: string
    ): Promise<RiskAssessment> {
        const caseData = await prisma.case.findUnique({
            where: { id: caseId },
        });

        if (!caseData) {
            throw new Error('Case not found');
        }

        // Determine recommended action based on risk level
        let recommendedAction = 'Continue normal processing';
        if (riskLevel === 'CRITICAL') {
            recommendedAction = 'Escalate to senior medical advisor immediately';
        } else if (riskLevel === 'HIGH') {
            recommendedAction = 'Require additional medical review before proceeding';
        } else if (riskLevel === 'MEDIUM') {
            recommendedAction = 'Monitor closely and document all decisions';
        }

        // Update case with risk flag
        await prisma.case.update({
            where: { id: caseId },
            data: {
                status: riskLevel === 'CRITICAL' ? 'FLAGGED' : caseData.status,
                internalNotes: `${caseData.internalNotes || ''}\n\nRISK FLAG: ${riskLevel}\nRisk Factors: ${riskFactors.join(', ')}\nRecommended Action: ${recommendedAction}\nFlagged by: ${flaggedBy}`,
            },
        });

        // Create risk assessment record
        const assessment = await prisma.caseRiskAssessment.create({
            data: {
                caseId,
                riskLevel,
                riskFactors: JSON.stringify(riskFactors),
                recommendedAction,
                assessedBy: flaggedBy,
            },
        });

        // Auto-escalate critical cases
        if (riskLevel === 'CRITICAL') {
            await this.escalateToSeniorAdvisor(caseId, riskFactors, flaggedBy);
        }

        return {
            caseId,
            riskLevel,
            riskFactors,
            recommendedAction,
            assessedBy: flaggedBy,
        };
    }

    /**
     * Escalate case to senior medical advisor
     */
    async escalateToSeniorAdvisor(
        caseId: string,
        reason: string[],
        escalatedBy: string
    ): Promise<void> {
        const caseData = await prisma.case.findUnique({
            where: { id: caseId },
        });

        if (!caseData) {
            throw new Error('Case not found');
        }

        // Find senior medical advisors (users with SUPER_ADMIN or STAFF role)
        const seniorAdvisors = await prisma.user.findMany({
            where: {
                role: {
                    in: ['SUPER_ADMIN', 'STAFF'],
                },
            },
            take: 10, // Limit to first 10 available advisors
        });

        if (seniorAdvisors.length === 0) {
            // Fallback: assign to admin
            const admins = await prisma.user.findMany({
                where: {
                    role: 'SUPER_ADMIN',
                },
                take: 1,
            });

            if (admins.length > 0) {
                await prisma.case.update({
                    where: { id: caseId },
                    data: {
                        assignedToId: admins[0].id,
                        status: 'ESCALATED',
                        internalNotes: `${caseData.internalNotes || ''}\n\nESCALATED to Senior Advisor\nReason: ${reason.join(', ')}\nEscalated by: ${escalatedBy}`,
                    },
                });
            }
        } else {
            // Assign to first available senior advisor
            await prisma.case.update({
                where: { id: caseId },
                data: {
                    assignedToId: seniorAdvisors[0].id,
                    status: 'ESCALATED',
                    internalNotes: `${caseData.internalNotes || ''}\n\nESCALATED to Senior Advisor: ${seniorAdvisors[0].name}\nReason: ${reason.join(', ')}\nEscalated by: ${escalatedBy}`,
                },
            });
        }

        // Create escalation record
        await prisma.caseEscalation.create({
            data: {
                caseId,
                reason: reason.join(', '),
                escalatedBy,
                escalatedTo: seniorAdvisors[0]?.id || 'ADMIN',
            },
        });

        // TODO: Send notification to senior advisor
    }

    /**
     * Get all flagged/risky cases
     */
    async getFlaggedCases(riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') {
        const where: any = {
            riskAssessments: {
                some: {},
            },
        };

        if (riskLevel) {
            where.riskAssessments = {
                some: {
                    riskLevel,
                },
            };
        }

        return prisma.case.findMany({
            where,
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                riskAssessments: {
                    orderBy: {
                        assessedAt: 'desc',
                    },
                    take: 1,
                },
                eligibilityReviews: {
                    orderBy: {
                        reviewedAt: 'desc',
                    },
                    take: 1,
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    /**
     * Get case eligibility history
     */
    async getCaseEligibilityHistory(caseId: string) {
        return prisma.caseEligibilityReview.findMany({
            where: { caseId },
            include: {
                reviewer: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                reviewedAt: 'desc',
            },
        });
    }

    /**
     * Get case risk assessment history
     */
    async getCaseRiskHistory(caseId: string) {
        return prisma.caseRiskAssessment.findMany({
            where: { caseId },
            include: {
                assessor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                assessedAt: 'desc',
            },
        });
    }
}
