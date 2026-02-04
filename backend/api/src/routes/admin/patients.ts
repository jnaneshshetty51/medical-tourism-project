/**
 * Admin API - Patient Management Routes
 * Allows admins to view and manage all patients
 */

import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/admin/patients
 * Get all patients with filters and pagination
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
            const country = req.query.country as string | undefined;
            const consentStatus = req.query.consentStatus as string | undefined;
            const hasActiveCases = req.query.hasActiveCases as string | undefined;

            const skip = (page - 1) * pageSize;

            const where: any = {
                role: 'PATIENT',
            };

            // Search filter
            if (search) {
                where.OR = [
                    { name: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                ];
            }

            // Country filter
            if (country) {
                where.country = country;
            }

            // Consent status filter (if you have a consent field)
            if (consentStatus) {
                // Adjust based on your schema
                // where.consentStatus = consentStatus;
            }

            // Active cases filter
            if (hasActiveCases !== undefined) {
                const hasActive = hasActiveCases === 'true';
                const activeCaseCount = await prisma.case.count({
                    where: {
                        status: { notIn: ['CLOSED', 'CANCELLED', 'COMPLETED'] },
                    },
                });

                if (hasActive) {
                    // Get patients with active cases
                    const patientsWithActiveCases = await prisma.case.findMany({
                        where: {
                            status: { notIn: ['CLOSED', 'CANCELLED', 'COMPLETED'] },
                        },
                        select: {
                            patientId: true,
                        },
                        distinct: ['patientId'],
                    });

                    const patientIds = patientsWithActiveCases.map((c) => c.patientId);
                    where.id = { in: patientIds };
                } else if (activeCaseCount > 0) {
                    // Get patients without active cases
                    const patientsWithActiveCases = await prisma.case.findMany({
                        where: {
                            status: { notIn: ['CLOSED', 'CANCELLED', 'COMPLETED'] },
                        },
                        select: {
                            patientId: true,
                        },
                        distinct: ['patientId'],
                    });

                    const patientIds = patientsWithActiveCases.map((c) => c.patientId);
                    where.id = { notIn: patientIds };
                }
            }

            // Get patients with case counts
            const [patients, total] = await Promise.all([
                prisma.user.findMany({
                    where,
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        country: true,
                        language: true,
                        createdAt: true,
                        // Add consent status if available in your schema
                    },
                    skip,
                    take: pageSize,
                    orderBy: {
                        createdAt: 'desc',
                    },
                }),
                prisma.user.count({ where }),
            ]);

            // Get case counts for each patient
            const patientIds = patients.map((p) => p.id);
            const caseCounts = await prisma.case.groupBy({
                by: ['patientId'],
                where: {
                    patientId: { in: patientIds },
                },
                _count: {
                    id: true,
                },
            });

            const activeCaseCounts = await prisma.case.groupBy({
                by: ['patientId'],
                where: {
                    patientId: { in: patientIds },
                    status: { notIn: ['CLOSED', 'CANCELLED', 'COMPLETED'] },
                },
                _count: {
                    id: true,
                },
            });

            const caseCountMap = new Map(caseCounts.map((c) => [c.patientId, c._count.id]));
            const activeCaseCountMap = new Map(
                activeCaseCounts.map((c) => [c.patientId, c._count.id])
            );

            // Format response
            const formattedPatients = patients.map((patient) => ({
                id: patient.id,
                email: patient.email,
                name: patient.name || undefined,
                country: patient.country || undefined,
                language: patient.language || undefined,
                consentStatus: 'GRANTED', // Adjust based on your schema
                activeCasesCount: activeCaseCountMap.get(patient.id) || 0,
                pastCasesCount: (caseCountMap.get(patient.id) || 0) - (activeCaseCountMap.get(patient.id) || 0),
                createdAt: patient.createdAt.toISOString(),
            }));

            res.json({
                patients: formattedPatients,
                total,
                page,
                pageSize,
                hasMore: skip + patients.length < total,
            });
        } catch (error: any) {
            console.error('Error fetching patients:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * GET /api/admin/patients/:id
 * Get patient by ID
 */
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            const patient = await prisma.user.findUnique({
                where: { id, role: 'PATIENT' },
                include: {
                    cases: {
                        include: {
                            quotes: true,
                            payments: true,
                        },
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                },
            });

            if (!patient) {
                return res.status(404).json({ error: 'Patient not found' });
            }

            res.json(patient);
        } catch (error: any) {
            console.error('Error fetching patient:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * PATCH /api/admin/patients/:id
 * Update patient
 */
router.patch(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const patient = await prisma.user.update({
                where: { id, role: 'PATIENT' },
                data: updateData,
            });

            res.json(patient);
        } catch (error: any) {
            console.error('Error updating patient:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
