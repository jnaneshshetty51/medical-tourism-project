import { Router, Response } from 'express';
import { authenticate, requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { NotificationAutomationService } from '../services/notification-automation.service';

const router = Router();
const automationService = new NotificationAutomationService();

/**
 * POST /api/notification-automation/trigger
 * Manually trigger a notification (admin only)
 */
router.post(
    '/trigger',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { trigger, context } = req.body;

            if (!trigger || !context) {
                return res.status(400).json({
                    error: 'Trigger and context are required',
                });
            }

            await automationService.processTrigger(trigger, context);

            return res.json({
                success: true,
                message: 'Notification triggered successfully',
            });
        } catch (error: any) {
            console.error('Error triggering notification:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/notification-automation/case-status-change
 * Trigger notification for case status change
 */
router.post(
    '/case-status-change',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, newStatus, oldStatus } = req.body;

            if (!caseId || !newStatus) {
                return res.status(400).json({
                    error: 'Case ID and new status are required',
                });
            }

            await automationService.onCaseStatusChange(caseId, newStatus, oldStatus || '');

            return res.json({
                success: true,
                message: 'Case status change notification triggered',
            });
        } catch (error: any) {
            console.error('Error triggering case status notification:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/notification-automation/opinion-submitted
 * Trigger notification for opinion submitted
 */
router.post(
    '/opinion-submitted',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { opinionId, caseId } = req.body;

            if (!opinionId || !caseId) {
                return res.status(400).json({
                    error: 'Opinion ID and case ID are required',
                });
            }

            await automationService.onOpinionSubmitted(opinionId, caseId);

            return res.json({
                success: true,
                message: 'Opinion submitted notification triggered',
            });
        } catch (error: any) {
            console.error('Error triggering opinion notification:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/notification-automation/payment-due
 * Trigger notification for payment due
 */
router.post(
    '/payment-due',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { paymentId, caseId } = req.body;

            if (!paymentId || !caseId) {
                return res.status(400).json({
                    error: 'Payment ID and case ID are required',
                });
            }

            await automationService.onPaymentDue(paymentId, caseId);

            return res.json({
                success: true,
                message: 'Payment due notification triggered',
            });
        } catch (error: any) {
            console.error('Error triggering payment notification:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/notification-automation/sla-breach
 * Trigger notification for SLA breach
 */
router.post(
    '/sla-breach',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, slaType, breachTime } = req.body;

            if (!caseId || !slaType) {
                return res.status(400).json({
                    error: 'Case ID and SLA type are required',
                });
            }

            await automationService.onSLABreach(
                caseId,
                slaType,
                breachTime ? new Date(breachTime) : new Date()
            );

            return res.json({
                success: true,
                message: 'SLA breach notification triggered',
            });
        } catch (error: any) {
            console.error('Error triggering SLA breach notification:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/notification-automation/travel-milestone
 * Trigger notification for travel milestone
 */
router.post(
    '/travel-milestone',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { travelPlanId, milestone, caseId } = req.body;

            if (!travelPlanId || !milestone || !caseId) {
                return res.status(400).json({
                    error: 'Travel plan ID, milestone, and case ID are required',
                });
            }

            await automationService.onTravelMilestone(travelPlanId, milestone, caseId);

            return res.json({
                success: true,
                message: 'Travel milestone notification triggered',
            });
        } catch (error: any) {
            console.error('Error triggering travel milestone notification:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

export default router;
