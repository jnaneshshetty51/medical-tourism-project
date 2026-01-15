import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/availability
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const resourceType = req.query.resourceType as string | undefined;
            const surgeonId = req.query.surgeonId as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;
            const isAvailable = req.query.isAvailable as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital membership
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Build filter
            const where: any = {
                hospitalId: hospitalUser.hospitalId,
            };

            if (resourceType) {
                where.resourceType = resourceType;
            }

            if (surgeonId) {
                where.surgeonId = surgeonId;
            }

            if (startDate) {
                where.date = {
                    ...where.date,
                    gte: new Date(startDate),
                };
            }

            if (endDate) {
                where.date = {
                    ...where.date,
                    lte: new Date(endDate),
                };
            }

            if (isAvailable !== null && isAvailable !== undefined && isAvailable !== '') {
                where.isAvailable = isAvailable === 'true';
            }

            const availabilities = await prisma.hospitalAvailability.findMany({
                where,
                include: {
                    surgeon: true,
                    bookings: {
                        where: {
                            status: {
                                in: ['CONFIRMED', 'IN_PROGRESS'],
                            },
                        },
                    },
                },
                orderBy: [
                    { date: 'asc' },
                    { startTime: 'asc' },
                ],
            });

            // Parse JSON fields and calculate actual availability
            const availabilitiesData = availabilities.map((avail) => {
                const bookedCapacity = avail.bookings.length;
                const actualAvailableCapacity = avail.totalCapacity - bookedCapacity;

                return {
                    ...avail,
                    recurrenceRule: avail.recurrenceRule ? JSON.parse(avail.recurrenceRule) : null,
                    bookedCapacity,
                    actualAvailableCapacity,
                };
            });

            return res.json({ availabilities: availabilitiesData });
        } catch (error) {
            console.error('Error fetching availabilities:', error);
            return res.status(500).json({ error: 'Failed to fetch availabilities' });
        }
    }
);

// POST /api/hospital/availability
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                resourceType,
                surgeonId,
                date,
                startTime,
                endTime,
                totalCapacity,
                recurrenceRule,
                notes,
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital membership
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            if (!resourceType || !date || !startTime || !endTime) {
                return res.status(400).json({
                    error: 'Resource type, date, start time, and end time are required',
                });
            }

            // Generate resource name based on resource type
            let resourceName = resourceType;
            if (surgeonId && resourceType === 'SURGEON') {
                const surgeon = await prisma.surgeon.findUnique({
                    where: { id: surgeonId },
                    select: { name: true },
                });
                resourceName = surgeon?.name || `Surgeon ${surgeonId.slice(0, 8)}`;
            } else if (resourceType === 'BED') {
                resourceName = `Bed ${Date.now()}`;
            } else if (resourceType === 'OPERATING_ROOM') {
                resourceName = `OR ${Date.now()}`;
            }

            const availability = await prisma.hospitalAvailability.create({
                data: {
                    hospitalId: hospitalUser.hospitalId,
                    resourceType,
                    resourceName,
                    surgeonId: surgeonId || null,
                    date: new Date(date),
                    startTime,
                    endTime,
                    totalCapacity: totalCapacity || 1,
                    recurrenceRule: recurrenceRule ? JSON.stringify(recurrenceRule) : null,
                    notes: notes || null,
                    isAvailable: true,
                },
            });

            return res.status(201).json({ availability });
        } catch (error) {
            console.error('Error creating availability:', error);
            return res.status(500).json({ error: 'Failed to create availability' });
        }
    }
);

export default router;
