import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/appointments/available-slots
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const date = req.query.date as string | undefined;
            const staffId = req.query.staffId as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!date) {
                return res.status(400).json({ error: 'Date is required' });
            }

            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            const where: any = {
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
                isAvailable: true,
            };

            if (staffId) {
                where.staffId = staffId;
            }

            const slots = await prisma.availableTimeSlot.findMany({
                where,
                orderBy: {
                    startTime: 'asc',
                },
                select: {
                    id: true,
                    startTime: true,
                    endTime: true,
                    duration: true,
                    isAvailable: true,
                    date: true,
                },
            });

            // Format slots for frontend
            const formattedSlots = slots.map((slot) => ({
                id: slot.id,
                startTime: slot.startTime,
                endTime: slot.endTime,
                duration: slot.duration,
                isAvailable: slot.isAvailable,
            }));

            return res.json({ slots: formattedSlots });
        } catch (error) {
            console.error('Error fetching available slots:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
