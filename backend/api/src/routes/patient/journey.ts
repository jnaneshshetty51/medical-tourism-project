import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/patient/journey
 * Get patient journey timeline across all cases
 */
router.get('/', authenticate, requireRole(ROLES.PATIENT), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get all cases for the patient
        const cases = await prisma.case.findMany({
            where: {
                patientId: req.user.id,
            },
            include: {
                journeyMilestones: {
                    orderBy: { expectedDate: 'asc' },
                },
                quotes: {
                    select: {
                        id: true,
                        createdAt: true,
                        status: true,
                    },
                },
                payments: {
                    select: {
                        id: true,
                        createdAt: true,
                        status: true,
                        amount: true,
                    },
                },
                appointments: {
                    select: {
                        id: true,
                        date: true,
                        status: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Build comprehensive journey timeline
        const timeline: any[] = [];

        for (const caseItem of cases) {
            // Case creation milestone
            timeline.push({
                id: `case-${caseItem.id}`,
                caseId: caseItem.id,
                caseTitle: caseItem.treatmentType || 'Treatment Case',
                name: 'Case Created',
                description: `Treatment enquiry for ${caseItem.treatmentType || 'treatment'}`,
                category: 'ENQUIRY',
                status: 'COMPLETED',
                expectedDate: caseItem.createdAt,
                actualDate: caseItem.createdAt,
                type: 'CASE',
            });

            // Add journey milestones
            for (const milestone of caseItem.journeyMilestones) {
                timeline.push({
                    id: milestone.id,
                    caseId: caseItem.id,
                    caseTitle: caseItem.treatmentType || 'Treatment Case',
                    name: milestone.name,
                    description: milestone.description,
                    category: milestone.category,
                    status: milestone.status,
                    expectedDate: milestone.expectedDate,
                    actualDate: milestone.actualDate,
                    type: 'MILESTONE',
                });
            }

            // Add quote milestones
            for (const quote of caseItem.quotes) {
                timeline.push({
                    id: `quote-${quote.id}`,
                    caseId: caseItem.id,
                    caseTitle: caseItem.treatmentType || 'Treatment Case',
                    name: 'Quote Received',
                    description: `Quote ${quote.status === 'ACCEPTED' ? 'accepted' : 'received'}`,
                    category: 'QUOTE',
                    status: quote.status === 'ACCEPTED' ? 'COMPLETED' : 'PENDING',
                    expectedDate: quote.createdAt,
                    actualDate: quote.status === 'ACCEPTED' ? quote.createdAt : null,
                    type: 'QUOTE',
                });
            }

            // Add payment milestones
            for (const payment of caseItem.payments) {
                if (payment.status === 'SUCCESS') {
                    timeline.push({
                        id: `payment-${payment.id}`,
                        caseId: caseItem.id,
                        caseTitle: caseItem.treatmentType || 'Treatment Case',
                        name: 'Payment Received',
                        description: `Payment of ${payment.amount} processed`,
                        category: 'PAYMENT',
                        status: 'COMPLETED',
                        expectedDate: payment.createdAt,
                        actualDate: payment.createdAt,
                        type: 'PAYMENT',
                    });
                }
            }

            // Add appointment milestones
            for (const appointment of caseItem.appointments) {
                timeline.push({
                    id: `appointment-${appointment.id}`,
                    caseId: caseItem.id,
                    caseTitle: caseItem.treatmentType || 'Treatment Case',
                    name: 'Appointment Scheduled',
                    description: `Appointment ${appointment.status === 'CONFIRMED' ? 'confirmed' : 'scheduled'}`,
                    category: 'TREATMENT',
                    status: appointment.status === 'CONFIRMED' ? 'COMPLETED' : 'PENDING',
                    expectedDate: appointment.date,
                    actualDate: appointment.status === 'CONFIRMED' ? appointment.date : null,
                    type: 'APPOINTMENT',
                });
            }
        }

        // Sort timeline by date
        timeline.sort((a, b) => {
            const dateA = a.expectedDate ? new Date(a.expectedDate).getTime() : 0;
            const dateB = b.expectedDate ? new Date(b.expectedDate).getTime() : 0;
            return dateB - dateA; // Most recent first
        });

        // Calculate statistics
        const stats = {
            totalCases: cases.length,
            activeCases: cases.filter((c) => c.status !== 'CLOSED').length,
            completedMilestones: timeline.filter((t) => t.status === 'COMPLETED').length,
            pendingMilestones: timeline.filter((t) => t.status === 'PENDING').length,
            inProgressMilestones: timeline.filter((t) => t.status === 'IN_PROGRESS').length,
        };

        res.json({
            timeline,
            stats,
            cases: cases.map((c) => ({
                id: c.id,
                treatmentType: c.treatmentType,
                status: c.status,
                createdAt: c.createdAt,
            })),
        });
    } catch (error: any) {
        console.error('Error fetching journey timeline:', error);
        res.status(500).json({ error: 'Failed to fetch journey timeline' });
    }
});

export default router;
