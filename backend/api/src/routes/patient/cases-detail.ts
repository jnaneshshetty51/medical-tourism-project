import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, getUnifiedTimeline } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/cases/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const caseData = await prisma.case.findUnique({
                where: { id },
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                            country: true,
                            city: true,
                        },
                    },
                    quotes: {
                        where: {
                            moderationStatus: 'APPROVED',
                        } as any,
                        include: {
                            hospital: {
                                select: {
                                    id: true,
                                    slug: true,
                                    name: true,
                                    city: true,
                                },
                            },
                        },
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                    medicalOpinions: {
                        where: {
                            status: 'SHARED_WITH_PATIENT',
                        },
                        include: {
                            doctor: {
                                select: {
                                    id: true,
                                    name: true,
                                    specialization: true,
                                    medicalDegree: true,
                                },
                            },
                            hospital: {
                                select: {
                                    id: true,
                                    name: true,
                                    city: true,
                                },
                            },
                        },
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                    hospitalAssignments: {
                        where: {
                            status: 'APPROVED',
                        },
                        include: {
                            hospital: {
                                select: {
                                    id: true,
                                    name: true,
                                    city: true,
                                    gallery: true,
                                },
                            },
                        },
                    },
                    caseAssignments: {
                        include: {
                            doctor: {
                                select: {
                                    id: true,
                                    name: true,
                                    specialization: true,
                                    photoUrl: true,
                                    hospitalId: true,
                                    yearsExperience: true,
                                    medicalDegree: true,
                                },
                            },
                        },
                    },
                    payments: {
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                    files: {
                        where: { isLatest: true },
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                    notes: {
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                    history: {
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                    messages: {
                        include: {
                            sender: {
                                select: { id: true, name: true, role: true },
                            },
                        },
                        orderBy: { createdAt: 'desc' },
                    },
                    review: true,
                    travelPlan: true,
                    travelCoordination: {
                        include: {
                            hospital: {
                                select: {
                                    id: true,
                                    name: true,
                                    city: true,
                                },
                            },
                        },
                    },
                },
            });

            if (!caseData) {
                return res.status(404).json({ error: 'Case not found' });
            }

            // Verify the case belongs to the logged-in patient
            if (caseData.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            const result = {
                ...caseData,
                medicalInfo: caseData.medicalInfo ? JSON.parse(caseData.medicalInfo) : null,
                documents: caseData.documents ? JSON.parse(caseData.documents) : [],
                unifiedTimeline: getUnifiedTimeline(caseData, 'PATIENT'),
            };

            // Note: Translations can be added when translation utility is migrated
            // For now, returning data as-is

            return res.json({ case: result });
        } catch (error) {
            console.error('Error fetching case:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
