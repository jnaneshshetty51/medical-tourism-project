/**
 * Admin API - Hospital Management Routes
 * Allows admins to view and manage all hospitals
 */

import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/admin/hospitals
 * Get all hospitals with filters and pagination
 */
router.get(
    '/',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const pageSize = parseInt((req.query.pageSize as string) || '20');
            const search = req.query.search as string | undefined;
            const status = req.query.status as string | undefined;
            const country = req.query.country as string | undefined;

            const skip = (page - 1) * pageSize;

            const where: any = {};

            // Search filter
            if (search) {
                where.OR = [
                    { name: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                    { city: { contains: search, mode: 'insensitive' } },
                ];
            }

            // Status filter
            if (status) {
                if (status === 'ACTIVE') {
                    where.isActive = true;
                } else if (status === 'INACTIVE') {
                    where.isActive = false;
                } else if (status === 'PENDING') {
                    where.verificationStatus = 'PENDING';
                }
            }

            // Country filter
            if (country) {
                where.country = country;
            }

            // Get hospitals
            const [hospitals, total] = await Promise.all([
                prisma.hospital.findMany({
                    where,
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        country: true,
                        city: true,
                        rating: true,
                        isActive: true,
                        verificationStatus: true,
                        createdAt: true,
                    },
                    skip,
                    take: pageSize,
                    orderBy: {
                        createdAt: 'desc',
                    },
                }),
                prisma.hospital.count({ where }),
            ]);

            // Get case counts for each hospital
            const hospitalIds = hospitals.map((h) => h.id);
            const caseCounts = await prisma.hospitalAssignment.groupBy({
                by: ['hospitalId'],
                where: {
                    hospitalId: { in: hospitalIds },
                },
                _count: {
                    id: true,
                },
            });

            const caseCountMap = new Map(caseCounts.map((c) => [c.hospitalId, c._count.id]));

            // Format response
            const formattedHospitals = hospitals.map((hospital) => ({
                id: hospital.id,
                name: hospital.name,
                email: hospital.email,
                country: hospital.country || undefined,
                city: hospital.city || undefined,
                status: hospital.isActive ? 'ACTIVE' : 'INACTIVE',
                rating: hospital.rating || undefined,
                casesCount: caseCountMap.get(hospital.id) || 0,
                createdAt: hospital.createdAt.toISOString(),
            }));

            res.json({
                hospitals: formattedHospitals,
                total,
                page,
                pageSize,
                hasMore: skip + hospitals.length < total,
            });
        } catch (error: any) {
            console.error('Error fetching hospitals:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * GET /api/admin/hospitals/:id
 * Get hospital by ID
 */
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            const hospital = await prisma.hospital.findUnique({
                where: { id },
                include: {
                    doctors: {
                        select: {
                            id: true,
                            name: true,
                            specialization: true,
                            isActive: true,
                        },
                    },
                    hospitalAssignments: {
                        include: {
                            case: {
                                select: {
                                    id: true,
                                    status: true,
                                    treatmentType: true,
                                },
                            },
                        },
                    },
                },
            });

            if (!hospital) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            res.json(hospital);
        } catch (error: any) {
            console.error('Error fetching hospital:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * PATCH /api/admin/hospitals/:id
 * Update hospital
 */
router.patch(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const hospital = await prisma.hospital.update({
                where: { id },
                data: updateData,
            });

            res.json(hospital);
        } catch (error: any) {
            console.error('Error updating hospital:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
