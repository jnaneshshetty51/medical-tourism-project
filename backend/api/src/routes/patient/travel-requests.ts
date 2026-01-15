import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, sendEmail, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

// POST /api/patient/travel/requests
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseId, type, details } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseId || !type) {
                return res.status(400).json({
                    error: 'caseId and type are required',
                });
            }

            const caseRecord = await prisma.case.findFirst({
                where: {
                    id: caseId,
                    patientId: userId,
                },
                include: {
                    travelPlan: true,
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

            let travelPlan = caseRecord.travelPlan;
            if (!travelPlan) {
                travelPlan = await prisma.travelPlan.create({
                    data: {
                        caseId,
                    },
                });
            }

            const requestRecord = await prisma.travelRequest.create({
                data: {
                    travelPlanId: travelPlan.id,
                    type,
                    details,
                },
            });

            await logCaseHistory(
                caseId,
                'TRAVEL_REQUEST_CREATED',
                `Travel assistance requested: ${type}${details ? ` - ${details}` : ''}`,
                userId
            );

            // Notify assigned admin
            if (caseRecord.assignedTo) {
                await createNotification({
                    userId: caseRecord.assignedTo.id,
                    type: 'TRAVEL',
                    title: 'New Travel Request',
                    message: `Patient ${caseRecord.patient.name} has requested travel assistance: ${type}`,
                    link: `/admin/travel/${caseId}`,
                    priority: 'NORMAL',
                    category: 'TRAVEL_REQUEST',
                    metadata: {
                        requestId: requestRecord.id,
                        caseId,
                        type,
                    },
                }).catch((err) => console.error('Error creating notification:', err));

                // Send email to admin
                if (caseRecord.assignedTo.email) {
                    await sendEmail({
                        to: caseRecord.assignedTo.email,
                        subject: 'New Travel Request',
                        html: `
                            <p>Patient ${caseRecord.patient.name} has requested travel assistance:</p>
                            <p><strong>Type:</strong> ${type}</p>
                            ${details ? `<p><strong>Details:</strong> ${details}</p>` : ''}
                            <p><strong>Case:</strong> ${caseId}</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/travel/${caseId}">View Travel Plan</a></p>
                        `,
                    }).catch((err) => console.error('Error sending email:', err));
                }
            }

            return res.status(201).json({ request: requestRecord });
        } catch (error) {
            console.error('Error creating travel request:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
