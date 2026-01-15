import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, sanitizeCaseListForDoctor } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/doctor/cases
 * Get all cases assigned to the authenticated doctor
 */
router.get('/', authenticate, requireRole(ROLES.DOCTOR), async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Find the doctor record associated with this user
        const doctor = await prisma.doctor.findFirst({
            where: { userId },
            include: { hospital: true },
        });

        if (!doctor) {
            return res.status(404).json({ error: 'Doctor profile not found' });
        }

        // Find assignments for this doctor
        const assignments = await prisma.caseAssignment.findMany({
            where: { doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                country: true,
                            },
                        },
                    },
                },
            },
            orderBy: { assignedAt: 'desc' },
        });

        // Flatten the response for easier consumption in the dashboard
        // IMPORTANT: Only include clinical data, exclude pricing/quotes/travel
        const cases = assignments.map((a) => ({
            assignmentId: a.id,
            role: a.role,
            assignmentStatus: a.status,
            assignedAt: a.assignedAt,
            notes: a.notes,
            id: a.case.id,
            status: a.case.status,
            treatmentType: a.case.treatmentType,
            referenceNumber: a.case.referenceNumber,
            createdAt: a.case.createdAt,
            updatedAt: a.case.updatedAt,
            patient: {
                name: a.case.patient?.name || 'Unknown Patient',
                country: a.case.patient?.country || null,
            },
            // Explicitly exclude: quotes, payments, travelPlan, travelCoordination, hospitalAssignments
        }));

        // Sanitize to ensure no commercial data leaks through
        const sanitizedCases = sanitizeCaseListForDoctor(cases);

        return res.json({ cases: sanitizedCases });
    } catch (error: any) {
        console.error('Error fetching doctor cases:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
