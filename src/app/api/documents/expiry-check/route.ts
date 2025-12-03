import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';

// This endpoint should be called by a cron job to check for expiring documents
// Schedule to run daily
export async function POST(req: Request) {
    try {
        // For cron jobs, use API key authentication
        const apiKey = req.headers.get('x-api-key');
        if (apiKey !== process.env.CRON_API_KEY) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const now = new Date();
        const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

        // Find documents expiring within 30 days that haven't been warned yet
        const expiringDocuments = await prisma.document.findMany({
            where: {
                expiresAt: {
                    gte: now,
                    lte: thirtyDaysFromNow,
                },
                expiryWarningSent: false,
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                        assignedTo: {
                            select: {
                                id: true,
                                email: true,
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        const warningsSent = [];

        for (const document of expiringDocuments) {
            const daysUntilExpiry = Math.ceil(
                (new Date(document.expiresAt!).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
            );

            const patient = document.case.patient.user;

            // Send email to patient
            if (patient?.email) {
                try {
                    await sendEmail(
                        patient.email,
                        `Document Expiring Soon: ${document.name}`,
                        `
                            <h2>Document Expiring Soon</h2>
                            <p>Dear ${patient.name || 'Patient'},</p>
                            <p>This is a reminder that one of your documents will expire soon.</p>
                            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                                <h3 style="margin-top: 0; color: #92400e;">Document Details</h3>
                                <p><strong>Document:</strong> ${document.name}</p>
                                <p><strong>Expires:</strong> ${new Date(document.expiresAt!).toLocaleDateString()}</p>
                                <p><strong>Days Remaining:</strong> ${daysUntilExpiry}</p>
                                <p><strong>Case:</strong> ${document.case.treatmentType || 'Treatment'}</p>
                            </div>
                            <p>Please ensure you have an updated version of this document if needed.</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/documents">View Documents</a></p>
                            <p>— AstraVeda Global Care Care Team</p>
                        `
                    );
                } catch (emailError) {
                    console.error(`Error sending expiry warning email for document ${document.id}:`, emailError);
                }
            }

            // Create notification for patient
            if (patient?.id) {
                try {
                    await createNotification({
                        userId: patient.id,
                        type: 'DOCUMENT',
                        title: `Document Expiring Soon: ${document.name}`,
                        message: `Your document expires in ${daysUntilExpiry} days`,
                        link: `/patient/documents`,
                        metadata: {
                            documentId: document.id,
                            caseId: document.caseId,
                            expiresAt: document.expiresAt,
                        },
                    });
                } catch (notifError) {
                    console.error('Error creating expiry notification:', notifError);
                }
            }

            // Notify assigned staff
            if (document.case.assignedTo?.email) {
                try {
                    await sendEmail(
                        document.case.assignedTo.email,
                        `Document Expiring: ${document.name}`,
                        `
                            <h2>Document Expiring Soon</h2>
                            <p>The following document for one of your cases will expire soon:</p>
                            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                                <p><strong>Patient:</strong> ${patient?.name || 'N/A'}</p>
                                <p><strong>Document:</strong> ${document.name}</p>
                                <p><strong>Expires:</strong> ${new Date(document.expiresAt!).toLocaleDateString()}</p>
                                <p><strong>Days Remaining:</strong> ${daysUntilExpiry}</p>
                                <p><strong>Case:</strong> ${document.case.treatmentType || 'Treatment'}</p>
                            </div>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${document.caseId}">View Case</a></p>
                        `
                    );
                } catch (emailError) {
                    console.error('Error sending staff expiry notification:', emailError);
                }
            }

            // Mark warning as sent
            await prisma.document.update({
                where: { id: document.id },
                data: { expiryWarningSent: true },
            });

            warningsSent.push({
                documentId: document.id,
                documentName: document.name,
                daysUntilExpiry,
            });
        }

        return NextResponse.json({
            success: true,
            warningsSent: warningsSent.length,
            details: warningsSent,
        });
    } catch (error) {
        console.error('Error checking document expiry:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

