import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/messages/support
 * Send support message to admins
 */
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { content, subject } = req.body;

            if (!content || !content.trim()) {
                return res.status(400).json({ error: 'Message content is required' });
            }

            // Get user info
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { email: true, name: true },
            });

            // Find or create a general support case for this patient
            let supportCase = await prisma.case.findFirst({
                where: {
                    patientId: userId,
                    treatmentType: 'GENERAL_SUPPORT',
                    status: {
                        not: 'CLOSED',
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            // If no support case exists, create one
            if (!supportCase) {
                supportCase = await prisma.case.create({
                    data: {
                        patientId: userId,
                        treatmentType: 'GENERAL_SUPPORT',
                        destinationCity: 'Support',
                        medicalInfo: JSON.stringify({
                            description: 'General support and assistance requests',
                        }),
                        status: 'NEW',
                        source: 'PATIENT_SUPPORT',
                    },
                });

                // Create case history entry
                await prisma.caseHistory.create({
                    data: {
                        caseId: supportCase.id,
                        action: 'CASE_CREATED',
                        details: 'General support case created for patient assistance',
                        performedBy: userId,
                    },
                });
            }

            // Create the message
            const message = await prisma.message.create({
                data: {
                    caseId: supportCase.id,
                    senderId: userId,
                    content: content.trim(),
                    type: 'TEXT',
                },
            });

            // Find all admin/staff users to notify
            const admins = await prisma.user.findMany({
                where: {
                    role: {
                        in: ['SUPER_ADMIN', 'STAFF'],
                    },
                },
                select: {
                    email: true,
                    name: true,
                },
            });

            // Send email notification to admins
            const emailSubject = subject || `New Support Request from ${user?.name || user?.email}`;
            const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || 'http://localhost:3000';
            const emailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .message-box { background: white; padding: 20px; border-left: 4px solid #0284C7; margin: 20px 0; }
                        .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>New Support Request</h1>
                        </div>
                        <div class="content">
                            <p>A patient has sent a support request and needs assistance.</p>
                            <div class="message-box">
                                <p><strong>Patient:</strong> ${user?.name || user?.email}</p>
                                <p><strong>Message:</strong></p>
                                <p>${content.trim().replace(/\n/g, '<br>')}</p>
                            </div>
                            <a href="${baseUrl}/admin/cases/${supportCase.id}" class="button">View Case & Respond</a>
                        </div>
                    </div>
                </body>
                </html>
            `;

            // Send to all admins
            for (const admin of admins) {
                if (admin.email) {
                    try {
                        await sendEmail({
                            to: admin.email,
                            subject: emailSubject,
                            html: emailHtml,
                        });
                    } catch (error) {
                        console.error(`Error sending email to admin ${admin.email}:`, error);
                    }
                }
            }

            return res.json({
                success: true,
                message: 'Support request sent successfully',
                caseId: supportCase.id,
                messageId: message.id,
            });
        } catch (error: any) {
            console.error('Error creating support request:', error);
            return res.status(500).json({ error: 'Failed to send support request' });
        }
    }
);

export default router;
