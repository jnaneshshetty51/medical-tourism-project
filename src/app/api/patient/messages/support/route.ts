import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isPatientRole } from '@/lib/rbac';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/patient', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a patient
        if (!isPatientRole(session?.user?.role)) {
            return NextResponse.json(
                { error: 'Forbidden - Patient access required' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { content, subject } = body;

        if (!content || !content.trim()) {
            return NextResponse.json(
                { error: 'Message content is required' },
                { status: 400 }
            );
        }

        // Find or create a general support case for this patient
        let supportCase = await prisma.case.findFirst({
            where: {
                patientId: session.user.id,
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
                    patientId: session.user.id,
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
                    performedBy: session.user.id,
                },
            });
        }

        // Create the message
        const message = await prisma.message.create({
            data: {
                caseId: supportCase.id,
                senderId: session.user.id,
                recipientId: null, // Will be assigned to admin
                content: content.trim(),
                type: 'TEXT',
                source: 'PATIENT_SUPPORT_REQUEST',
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
        const emailSubject = subject || `New Support Request from ${session.user.name || session.user.email}`;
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
                            <p><strong>Patient:</strong> ${session.user.name || session.user.email}</p>
                            <p><strong>Message:</strong></p>
                            <p>${content.trim().replace(/\n/g, '<br>')}</p>
                        </div>
                        <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${supportCase.id}" class="button">View Case & Respond</a>
                    </div>
                </div>
            </body>
            </html>
        `;

        // Send to all admins
        for (const admin of admins) {
            if (admin.email) {
                try {
                    await sendEmail(admin.email, emailSubject, emailHtml);
                } catch (error) {
                    console.error(`Error sending email to admin ${admin.email}:`, error);
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Support request sent successfully',
            caseId: supportCase.id,
            messageId: message.id,
        });
    } catch (error) {
        console.error('Error creating support request:', error);
        return NextResponse.json(
            { error: 'Failed to send support request' },
            { status: 500 }
        );
    }
}

