import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, detectPatientNextActions } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/patient/dashboard
 * Get patient dashboard data
 */
router.get('/', authenticate, requireRole(ROLES.PATIENT), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Fetch patient cases with all related data
        const cases = await prisma.case.findMany({
            where: {
                patientId: req.user.id,
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                quotes: {
                    where: {
                        moderationStatus: 'APPROVED',
                    },
                    select: {
                        id: true,
                        status: true,
                        costMin: true,
                        costMax: true,
                        hospital: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
                payments: {
                    select: {
                        id: true,
                        status: true,
                        amount: true,
                        currency: true,
                    },
                },
                hospitalAssignments: {
                    include: {
                        hospital: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate stats
        const totalCases = cases.length;
        const activeCases = cases.filter((c) => !['COMPLETED', 'CLOSED'].includes(c.status)).length;
        const quotesReceived = cases.reduce((sum, c) => sum + c.quotes.length, 0);
        const pendingPayments = cases.filter((c) => 
            c.payments.some((p) => p.status === 'PENDING')
        ).length;

        // Get recent cases (last 5)
        const recentCases = cases.slice(0, 5).map((c) => ({
            id: c.id,
            treatment: c.treatmentType || 'N/A',
            hospital: c.hospitalAssignments[0]?.hospital?.name || 'Not assigned',
            status: c.status,
            date: c.createdAt.toISOString(),
        }));

        // Get upcoming appointments
        const appointments = await prisma.appointment.findMany({
            where: {
                caseId: { in: cases.map(c => c.id) },
                status: { not: 'CANCELLED' },
                date: { gte: new Date() },
            },
            include: {
                case: {
                    select: {
                        patient: { select: { name: true } },
                        assignedTo: { select: { name: true } }
                    }
                }
            },
            orderBy: { date: 'asc' },
            take: 5,
        });

        const upcomingAppointments = appointments.map(apt => ({
            id: apt.id,
            title: apt.title,
            description: apt.description,
            date: apt.date.toISOString(),
            duration: apt.duration,
            type: apt.type,
            status: apt.status,
            meetingLink: apt.meetingLink,
            videoCallProvider: apt.videoCallProvider,
            case: {
                assignedTo: apt.case.assignedTo ? { name: apt.case.assignedTo.name } : null,
                patient: apt.case.patient ? { name: apt.case.patient.name } : null,
            }
        }));

        res.json({
            stats: {
                totalCases,
                activeCases,
                quotesReceived,
                pendingPayments,
            },
            recentCases,
            upcomingAppointments,
        });
    } catch (error: any) {
        console.error('Error fetching patient dashboard:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/patient/dashboard/next-actions
 * Get next actions for patient dashboard
 */
router.get('/next-actions', authenticate, requireRole(ROLES.PATIENT), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Fetch patient cases with all related data
        const cases = await prisma.case.findMany({
            where: {
                patientId: req.user.id,
            },
            include: {
                quotes: {
                    where: {
                        moderationStatus: 'APPROVED',
                    },
                },
                payments: true,
                medicalOpinions: {
                    where: {
                        status: 'SHARED_WITH_PATIENT',
                    },
                },
                travelPlan: true,
                travelCoordination: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Parse documents for each case
        const casesWithDocuments = cases.map(c => ({
            ...c,
            documents: c.documents ? (typeof c.documents === 'string' ? JSON.parse(c.documents) : c.documents) : [],
        }));

        // Use detectPatientNextActions from shared utilities
        const actions = detectPatientNextActions(casesWithDocuments);

        res.json({ actions });
    } catch (error: any) {
        console.error('Error fetching next actions:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
