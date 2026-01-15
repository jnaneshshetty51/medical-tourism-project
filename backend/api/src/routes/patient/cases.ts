import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, generateCaseReference, logCaseHistory, createNotification } from '@medical-tourism-project/shared-utilities';
import { emitCaseUpdate } from '../../../../realtime/events-service';

const router = Router();

/**
 * GET /api/patient/cases
 * Get all cases for the authenticated patient
 */
router.get('/', authenticate, requireRole(ROLES.PATIENT), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Fetch cases for the logged-in patient
        const cases = await prisma.case.findMany({
            where: {
                patientId: req.user.id,
            },
            include: {
                patient: true,
                quotes: true,
                payments: true,
                notes: true,
                files: true,
                history: {
                    orderBy: { createdAt: 'asc' },
                    take: 20,
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate stats
        const stats = {
            totalCases: cases.length,
            activeCases: cases.filter((c: any) => !['COMPLETED', 'CLOSED'].includes(c.status)).length,
            quotesReceived: cases.reduce((sum: number, c: any) => sum + c.quotes.length, 0),
            pendingPayments: cases.filter((c: any) => c.status === 'PAYMENT_PENDING').length,
        };

        res.json({ cases, stats });
    } catch (error: any) {
        console.error('Error fetching patient cases:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/patient/cases
 * Create a new case for the authenticated patient
 */
router.post('/', authenticate, requireRole(ROLES.PATIENT), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { treatmentType, destinationCity, medicalInfo, additionalNotes } = req.body;

        // Validate required fields
        if (!treatmentType) {
            return res.status(400).json({ error: 'Treatment type is required' });
        }

        // Generate case reference
        const referenceNumber = generateCaseReference();

        // Create the case
        const newCase = await prisma.case.create({
            data: {
                patientId: req.user.id,
                treatmentType,
                destinationCity: destinationCity || null,
                medicalInfo: medicalInfo || additionalNotes ? JSON.stringify({
                    description: medicalInfo || additionalNotes,
                }) : null,
                referenceNumber,
                status: 'NEW',
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        // Log case history
        await logCaseHistory(
            newCase.id,
            'CASE_CREATED',
            `New case created: ${treatmentType}`,
            req.user.id
        );

        // Notify patient
        await createNotification({
            userId: req.user.id,
            type: 'CASE',
            title: 'Case Created Successfully',
            message: `Your case for ${treatmentType} has been created successfully. Our team will review it shortly.`,
            link: `/patient/cases/${newCase.id}`,
            priority: 'NORMAL',
            category: 'CASE_CREATED',
            metadata: {
                caseId: newCase.id,
                referenceNumber,
                treatmentType,
            },
        }).catch((err) => console.error('Error creating notification:', err));

        // Emit real-time event
        emitCaseUpdate(newCase.id, req.user.id, {
            status: newCase.status,
            treatmentType: newCase.treatmentType,
        });

        res.status(201).json({ case: newCase });
    } catch (error: any) {
        console.error('Error creating case:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
