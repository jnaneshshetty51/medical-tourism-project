import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, createNotification, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/documents/requests
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const caseId = req.query.caseId as string | undefined;
            const status = req.query.status as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get all cases for this patient
            const patientCases = await prisma.case.findMany({
                where: { patientId: userId },
                select: { id: true },
            });

            const caseIds = patientCases.map((c) => c.id);

            const where: any = {
                caseId: { in: caseIds },
                OR: [
                    { requestedBy: userId }, // Requests made by patient
                    { requestedFrom: userId }, // Requests from hospital/admin for patient
                ],
            };

            if (caseId) {
                where.caseId = caseId;
            }

            if (status) {
                where.status = status;
            }

            const requests = await prisma.documentRequest.findMany({
                where,
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            destinationCity: true,
                        },
                    },
                    fulfilledDocument: {
                        select: {
                            id: true,
                            name: true,
                            url: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            });

            // Enrich with requester info
            const enrichedRequests = await Promise.all(
                requests.map(async (req) => {
                    const requester = req.requestedBy
                        ? await prisma.user.findUnique({
                              where: { id: req.requestedBy },
                              select: {
                                  id: true,
                                  name: true,
                                  email: true,
                                  role: true,
                              },
                          })
                        : null;

                    return {
                        ...req,
                        requestedByUser: requester,
                        isRequestedByPatient: req.requestedBy === userId,
                    };
                })
            );

            return res.json({ requests: enrichedRequests });
        } catch (error) {
            console.error('Error fetching document requests:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/patient/documents/requests
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseId, documentType, description, priority = 'NORMAL' } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseId || !documentType) {
                return res.status(400).json({
                    error: 'Case ID and document type are required',
                });
            }

            // Verify case ownership
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    assignedTo: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if (caseRecord.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            // Create document request
            const request = await prisma.documentRequest.create({
                data: {
                    caseId,
                    requestedBy: userId,
                    requestedFrom: userId, // Patient who needs to provide the document
                    documentType,
                    description,
                    priority,
                    status: 'PENDING',
                },
                include: {
                    case: {
                        select: {
                            treatmentType: true,
                        },
                    },
                },
            });

            // Log in case history
            await logCaseHistory(
                caseId,
                'DOCUMENT_REQUESTED',
                `Document request: ${documentType}${description ? ` - ${description}` : ''}`,
                userId
            );

            // Notify assigned admin if exists
            if (caseRecord.assignedTo) {
                await createNotification({
                    userId: caseRecord.assignedTo.id,
                    type: 'DOCUMENT_REQUEST',
                    title: 'New Document Request',
                    message: `Patient ${caseRecord.patient.name} requested document: ${documentType} for case ${caseId}`,
                    link: `/admin/cases/${caseId}`,
                    priority: priority === 'URGENT' ? 'HIGH' : 'NORMAL',
                    category: 'DOCUMENT_REQUEST',
                    metadata: {
                        caseId,
                        documentType,
                        requestId: request.id,
                    },
                }).catch((err) => console.error('Error creating notification:', err));

                // Send email for urgent requests
                if (priority === 'URGENT' && caseRecord.assignedTo.email) {
                    await sendEmail({
                        to: caseRecord.assignedTo.email,
                        subject: `Urgent: Document Request - ${documentType}`,
                        html: `
                            <p>Patient ${caseRecord.patient.name} has requested an urgent document:</p>
                            <p><strong>Document Type:</strong> ${documentType}</p>
                            <p><strong>Description:</strong> ${description || 'N/A'}</p>
                            <p><strong>Case:</strong> ${caseId}</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${caseId}">View Case</a></p>
                        `,
                    }).catch((err) => console.error('Error sending email:', err));
                }
            }

            return res.status(201).json({ request });
        } catch (error) {
            console.error('Error creating document request:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
