import { Router, Request, Response } from 'express';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/hospitals/:slug/doctors
 * Get doctors for a hospital by slug (public route)
 */
router.get('/:slug/doctors', async (req: Request, res: Response) => {
    try {
        const { slug } = req.params;

        if (!slug) {
            return res.status(400).json({
                error: 'Hospital slug is required',
            });
        }

        // 1. Find the hospital by slug
        const hospital = await prisma.hospital.findUnique({
            where: { slug },
            select: { id: true, name: true }
        });

        if (!hospital) {
            return res.status(404).json({
                error: 'Hospital not found',
            });
        }

        // 2. Fetch active doctors for this hospital
        const doctors = await prisma.doctor.findMany({
            where: {
                hospitalId: hospital.id,
                isActive: true,
            },
            select: {
                id: true,
                name: true,
                specialization: true,
                medicalDegree: true,
                yearsExperience: true,
                photoUrl: true,
                bio: true,
                languages: true,
                isFeatured: true,
                avgSatisfaction: true,
                availability: {
                    where: { isAvailable: true },
                    take: 1
                }
            },
            orderBy: [
                { isFeatured: 'desc' },
                { displayOrder: 'asc' },
                { name: 'asc' }
            ]
        });

        // Parse any JSON fields
        const parsedDoctors = doctors.map(doc => ({
            ...doc,
            qualifications: doc.medicalDegree,
            experience: doc.yearsExperience,
            languages: typeof doc.languages === 'string' ? JSON.parse(doc.languages) : doc.languages,
            averageRating: doc.avgSatisfaction,
            // Create a derived available boolean
            isAvailable: doc.availability.length > 0
        }));

        res.json({ doctors: parsedDoctors });
    } catch (error: any) {
        console.error('Error fetching doctors:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
