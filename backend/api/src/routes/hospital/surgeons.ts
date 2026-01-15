import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/hospital/surgeons
 * List all surgeons for the hospital
 */
router.get('/', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
        });

        if (!hospitalUser) {
            return res.status(404).json({ error: 'Hospital not found' });
        }

        const { specialization, isActive } = req.query;

        // Build filter
        const where: any = {
            hospitalId: hospitalUser.hospitalId,
        };

        if (specialization) {
            where.specialization = specialization as string;
        }

        if (isActive !== null && isActive !== undefined && isActive !== '') {
            where.isActive = isActive === 'true';
        }

        const surgeons = await prisma.surgeon.findMany({
            where,
            include: {
                _count: {
                    select: {
                        availabilities: true,
                        bookings: true,
                    },
                },
            },
            orderBy: [
                { isActive: 'desc' },
                { name: 'asc' },
            ],
        });

        // Parse JSON fields
        const surgeonsData = surgeons.map((surgeon) => ({
            ...surgeon,
            languages: surgeon.languages ? JSON.parse(surgeon.languages as string) : [],
            workingDays: surgeon.workingDays ? JSON.parse(surgeon.workingDays as string) : [],
            workingHours: surgeon.workingHours
                ? JSON.parse(surgeon.workingHours as string)
                : null,
        }));

        res.json({ surgeons: surgeonsData });
    } catch (error: any) {
        console.error('Error fetching surgeons:', error);
        res.status(500).json({ error: 'Failed to fetch surgeons' });
    }
});

/**
 * POST /api/hospital/surgeons
 * Create new surgeon
 */
router.post('/', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
        });

        if (!hospitalUser) {
            return res.status(404).json({ error: 'Hospital not found' });
        }

        const {
            name,
            specialization,
            qualifications,
            experience,
            email,
            phone,
            licenseNumber,
            bio,
            languages,
            workingDays,
            workingHours,
        } = req.body;

        // Validation
        if (!name || !specialization) {
            return res.status(400).json({
                error: 'Name and specialization are required',
            });
        }

        const surgeon = await prisma.surgeon.create({
            data: {
                hospitalId: hospitalUser.hospitalId,
                name,
                specialization,
                qualifications,
                experience: experience ? parseInt(experience) : null,
                email,
                phone,
                licenseNumber,
                bio,
                languages: languages ? JSON.stringify(languages) : null,
                workingDays: workingDays ? JSON.stringify(workingDays) : null,
                workingHours: workingHours ? JSON.stringify(workingHours) : null,
            },
        });

        res.status(201).json({ surgeon });
    } catch (error: any) {
        console.error('Error creating surgeon:', error);
        res.status(500).json({ error: 'Failed to create surgeon' });
    }
});

export default router;
