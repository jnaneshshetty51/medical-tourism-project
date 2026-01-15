import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, createNotification, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/documents/requests
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const status = req.query.status as string | undefined;
            const priority = req.query.priority as string | undefined;
            const caseId = req.query.caseId as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Get all cases for this hospital
            const hospitalCases = await prisma.case.findMany({
                where: {
                    hospitalAssignments: {
                        some: { hospitalId: hospitalUser.hospitalId },
                    },
                },
                select: { id: true },
            });

            const caseIds = hospitalCases.map((c) => c.id);

            const where: any = {
                caseId: { in: caseIds },
            };

            if (status) where.status = status;
            if (priority) where.priority = priority;
            if (caseId) where.caseId = caseId;

            const requests = await prisma.documentRequest.findMany({
                where,
                include: {
                    case: {
                        include: {
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                    phone: true,
                                },
                            },
                        },
                    },
                    fulfilledDocument: true,
                },
                orderBy: [
                    { priority: 'desc' },
                    { createdAt: 'desc' },
                ],
            });

            // Check for expiring documents and missing documents
            const now = new Date();
            const requestsWithAlerts = requests.map((req) => ({
                ...req,
                isExpiring:
                    req.expiryDate &&
                    new Date(req.expiryDate) < new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
                isOverdue:
                    req.status === 'PENDING' &&
                    new Date(req.createdAt).getTime() < now.getTime() - 7 * 24 * 60 * 60 * 1000,
            }));

            return res.json({ requests: requestsWithAlerts });
        } catch (error) {
            console.error('Error fetching document requests:', error);
            return res.status(500).json({ error: 'Failed to fetch document requests' });
        }
    }
);

// POST /api/hospital/documents/requests
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { requests: requestsArray, caseId, single, documentType, description, priority, expiryDate, autoReminderEnabled, reminderFrequency } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Handle single request
            if (single) {
                if (!caseId || !documentType) {
                    return res.status(400).json({
                        error: 'Case ID and document type are required',
                    });
                }

                const caseRecord = await prisma.case.findUnique({
                    where: { id: caseId },
                    select: { patientId: true },
                });

                if (!caseRecord) {
                    return res.status(404).json({ error: 'Case not found' });
                }

                const docRequest = await prisma.documentRequest.create({
                    data: {
                        caseId,
                        requestedBy: userId,
                        requestedFrom: caseRecord.patientId,
                        documentType,
                        description,
                        priority: priority || 'NORMAL',
                        expiryDate: expiryDate ? new Date(expiryDate) : null,
                        autoReminderEnabled: autoReminderEnabled !== false,
                        reminderFrequency: reminderFrequency || 3,
                    },
                    include: {
                        case: {
                            include: {
                                patient: true,
                            },
                        },
                    },
                });

                // Create notification for patient
                if (caseRecord.patientId) {
                    await createNotification({
                        userId: caseRecord.patientId,
                        type: 'DOCUMENT_REQUEST',
                        title: 'Document Request',
                        message: `You have been requested to provide: ${documentType}${description ? ` - ${description}` : ''}`,
                        link: `/patient/cases/${caseId}`,
                        priority: priority === 'URGENT' ? 'HIGH' : 'NORMAL',
                        category: 'DOCUMENT_REQUEST',
                        metadata: {
                            caseId,
                            documentType,
                            requestId: docRequest.id,
                        },
                    }).catch((err) => console.error('Error creating notification:', err));
                }

                return res.status(201).json({ request: docRequest });
            }

            // Handle batch requests
            if (requestsArray && Array.isArray(requestsArray)) {
                const createdRequests = [];

                for (const req of requestsArray) {
                    const caseRecord = await prisma.case.findUnique({
                        where: { id: req.caseId },
                        select: { patientId: true },
                    });

                    if (!caseRecord) continue;

                    const docRequest = await prisma.documentRequest.create({
                        data: {
                            caseId: req.caseId,
                            requestedBy: userId,
                            requestedFrom: caseRecord.patientId,
                            documentType: req.documentType,
                            description: req.description,
                            priority: req.priority || 'NORMAL',
                            expiryDate: req.expiryDate ? new Date(req.expiryDate) : null,
                        },
                    });

                    createdRequests.push(docRequest);

                    // Create notification for patient
                    if (caseRecord.patientId) {
                        await createNotification({
                            userId: caseRecord.patientId,
                            type: 'DOCUMENT_REQUEST',
                            title: 'Document Request',
                            message: `You have been requested to provide: ${req.documentType}${req.description ? ` - ${req.description}` : ''}`,
                            link: `/patient/cases/${req.caseId}`,
                            priority: req.priority === 'URGENT' ? 'HIGH' : 'NORMAL',
                            category: 'DOCUMENT_REQUEST',
                            metadata: {
                                caseId: req.caseId,
                                documentType: req.documentType,
                                requestId: docRequest.id,
                            },
                        }).catch((err) => console.error('Error creating notification:', err));
                    }
                }

                return res.status(201).json({
                    requests: createdRequests,
                    count: createdRequests.length,
                });
            }

            return res.status(400).json({
                error: 'Invalid request format',
            });
        } catch (error) {
            console.error('Error creating document request:', error);
            return res.status(500).json({ error: 'Failed to create document request' });
        }
    }
);

export default router;
