import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { CaseRoutingService } from '../services/case-routing.service';

const router = Router();
const routingService = new CaseRoutingService();

/**
 * POST /api/case-routing/route
 * Route a case based on multiple criteria
 */
router.post(
    '/route',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF, ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, treatmentType, destinationCountry, preferredHospitalId, preferredDoctorId, urgency } = req.body;

            if (!caseId) {
                return res.status(400).json({ error: 'Case ID is required' });
            }

            const results = await routingService.routeCase({
                caseId,
                treatmentType,
                destinationCountry,
                preferredHospitalId,
                preferredDoctorId,
                urgency,
            });

            return res.json({
                success: true,
                results,
                count: results.length,
            });
        } catch (error: any) {
            console.error('Error routing case:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/case-routing/route-by-treatment
 * Route case based on treatment type
 */
router.post(
    '/route-by-treatment',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF, ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, treatmentType } = req.body;

            if (!caseId || !treatmentType) {
                return res.status(400).json({ error: 'Case ID and treatment type are required' });
            }

            const results = await routingService.routeByTreatment(caseId, treatmentType);

            return res.json({
                success: true,
                results,
                count: results.length,
            });
        } catch (error: any) {
            console.error('Error routing by treatment:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/case-routing/route-by-country
 * Route case based on destination country
 */
router.post(
    '/route-by-country',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF, ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, destinationCountry } = req.body;

            if (!caseId || !destinationCountry) {
                return res.status(400).json({ error: 'Case ID and destination country are required' });
            }

            const results = await routingService.routeByCountry(caseId, destinationCountry);

            return res.json({
                success: true,
                results,
                count: results.length,
            });
        } catch (error: any) {
            console.error('Error routing by country:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/case-routing/check-availability
 * Check hospital availability for routing
 */
router.post(
    '/check-availability',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF, ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { caseId, minAvailableSlots } = req.body;

            if (!caseId) {
                return res.status(400).json({ error: 'Case ID is required' });
            }

            const results = await routingService.routeWithAvailabilityCheck(
                caseId,
                minAvailableSlots || 1
            );

            return res.json({
                success: true,
                results,
                count: results.length,
            });
        } catch (error: any) {
            console.error('Error checking availability:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

export default router;
