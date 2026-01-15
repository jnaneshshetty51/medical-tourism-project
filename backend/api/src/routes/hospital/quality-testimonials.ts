import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/quality/testimonials
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const status = req.query.status as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const where: any = {
                hospitalId: hospitalUser.hospitalId,
            };

            if (status) where.status = status;

            const testimonials = await prisma.testimonial.findMany({
                where,
                orderBy: [
                    { isFeatured: 'desc' },
                    { rating: 'desc' },
                    { createdAt: 'desc' },
                ],
            });

            // Parse JSON fields
            const testimonialsWithParsed = testimonials.map((t) => ({
                ...t,
                photos: t.photos ? JSON.parse(t.photos) : [],
            }));

            // Calculate summary stats
            const avgRating =
                testimonials.length > 0
                    ? testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length
                    : 0;

            const published = testimonials.filter((t) => t.status === 'PUBLISHED').length;
            const pending = testimonials.filter((t) => t.status === 'PENDING').length;

            return res.json({
                testimonials: testimonialsWithParsed,
                summary: {
                    total: testimonials.length,
                    published,
                    pending,
                    avgRating,
                },
            });
        } catch (error) {
            console.error('Error fetching testimonials:', error);
            return res.status(500).json({ error: 'Failed to fetch testimonials' });
        }
    }
);

// POST /api/hospital/quality/testimonials
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                patientId,
                patientName,
                patientCountry,
                patientAge,
                title,
                content,
                rating,
                treatmentType,
                treatmentDate,
                photos,
                videoUrl,
                hasPhotoConsent,
                hasVideoConsent,
                isFeatured,
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            if (!patientName || !content || rating === undefined || !treatmentType) {
                return res.status(400).json({
                    error: 'Patient name, content, rating, and treatment type are required',
                });
            }

            const testimonial = await prisma.testimonial.create({
                data: {
                    hospitalId: hospitalUser.hospitalId,
                    patientId,
                    patientName,
                    patientCountry,
                    patientAge,
                    title,
                    content,
                    rating,
                    treatmentType,
                    treatmentDate: treatmentDate ? new Date(treatmentDate) : null,
                    photos: photos ? JSON.stringify(photos) : null,
                    videoUrl,
                    hasPhotoConsent: hasPhotoConsent || false,
                    hasVideoConsent: hasVideoConsent || false,
                    isFeatured: isFeatured || false,
                },
            });

            return res.status(201).json({ testimonial });
        } catch (error) {
            console.error('Error creating testimonial:', error);
            return res.status(500).json({ error: 'Failed to create testimonial' });
        }
    }
);

export default router;
