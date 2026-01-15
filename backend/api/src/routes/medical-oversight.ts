import { Router, Response } from 'express';
import { authenticate, requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { MedicalOversightService } from '../services/medical-oversight.service';

const router = Router();
const oversightService = new MedicalOversightService();

/**
 * POST /api/medical-oversight/review-eligibility
 * Approve or reject case eligibility
 */
router.post(
    '/review-eligibility',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, isEligible, reason, riskLevel, flags } = req.body;
            const reviewedBy = req.user?.id;

            if (!caseId || typeof isEligible !== 'boolean' || !reason) {
                return res.status(400).json({
                    error: 'Case ID, eligibility status, and reason are required',
                });
            }

            if (!reviewedBy) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const review = await oversightService.reviewCaseEligibility(
                caseId,
                isEligible,
                reason,
                reviewedBy,
                riskLevel,
                flags
            );

            return res.json({
                success: true,
                review,
            });
        } catch (error: any) {
            console.error('Error reviewing case eligibility:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/medical-oversight/review-opinion
 * Review medical opinions (high level)
 */
router.post(
    '/review-opinion',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { opinionId, status, reviewNotes } = req.body;
            const reviewedBy = req.user?.id;

            if (!opinionId || !status || !reviewNotes) {
                return res.status(400).json({
                    error: 'Opinion ID, status, and review notes are required',
                });
            }

            if (!reviewedBy) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!['APPROVED', 'REJECTED', 'NEEDS_REVISION'].includes(status)) {
                return res.status(400).json({
                    error: 'Status must be APPROVED, REJECTED, or NEEDS_REVISION',
                });
            }

            const review = await oversightService.reviewMedicalOpinion(
                opinionId,
                status,
                reviewNotes,
                reviewedBy
            );

            return res.json({
                success: true,
                review,
            });
        } catch (error: any) {
            console.error('Error reviewing medical opinion:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/medical-oversight/flag-risky
 * Flag risky cases
 */
router.post(
    '/flag-risky',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, riskLevel, riskFactors } = req.body;
            const flaggedBy = req.user?.id;

            if (!caseId || !riskLevel || !riskFactors || !Array.isArray(riskFactors)) {
                return res.status(400).json({
                    error: 'Case ID, risk level, and risk factors array are required',
                });
            }

            if (!['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(riskLevel)) {
                return res.status(400).json({
                    error: 'Risk level must be LOW, MEDIUM, HIGH, or CRITICAL',
                });
            }

            if (!flaggedBy) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const assessment = await oversightService.flagRiskyCase(
                caseId,
                riskLevel,
                riskFactors,
                flaggedBy
            );

            return res.json({
                success: true,
                assessment,
            });
        } catch (error: any) {
            console.error('Error flagging risky case:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/medical-oversight/escalate
 * Escalate case to senior medical advisor
 */
router.post(
    '/escalate',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, reason } = req.body;
            const escalatedBy = req.user?.id;

            if (!caseId || !reason) {
                return res.status(400).json({
                    error: 'Case ID and reason are required',
                });
            }

            if (!escalatedBy) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const reasonArray = Array.isArray(reason) ? reason : [reason];

            await oversightService.escalateToSeniorAdvisor(caseId, reasonArray, escalatedBy);

            return res.json({
                success: true,
                message: 'Case escalated to senior medical advisor',
            });
        } catch (error: any) {
            console.error('Error escalating case:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * GET /api/medical-oversight/flagged-cases
 * Get all flagged/risky cases
 */
router.get(
    '/flagged-cases',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const riskLevel = req.query.riskLevel as
                | 'LOW'
                | 'MEDIUM'
                | 'HIGH'
                | 'CRITICAL'
                | undefined;

            const cases = await oversightService.getFlaggedCases(riskLevel);

            return res.json({
                success: true,
                cases,
                count: cases.length,
            });
        } catch (error: any) {
            console.error('Error fetching flagged cases:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * GET /api/medical-oversight/case/:caseId/eligibility-history
 * Get case eligibility review history
 */
router.get(
    '/case/:caseId/eligibility-history',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId } = req.params;

            const history = await oversightService.getCaseEligibilityHistory(caseId);

            return res.json({
                success: true,
                history,
            });
        } catch (error: any) {
            console.error('Error fetching eligibility history:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * GET /api/medical-oversight/case/:caseId/risk-history
 * Get case risk assessment history
 */
router.get(
    '/case/:caseId/risk-history',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId } = req.params;

            const history = await oversightService.getCaseRiskHistory(caseId);

            return res.json({
                success: true,
                history,
            });
        } catch (error: any) {
            console.error('Error fetching risk history:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

export default router;
