import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { createVerificationToken, sendVerificationEmail } from '@/lib/auth-utils';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // Find the hospital user registration
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { id },
            include: {
                user: true,
                hospital: true,
            },
        });

        if (!hospitalUser) {
            return NextResponse.json(
                { error: 'Registration not found' },
                { status: 404 }
            );
        }

        // Approve the registration
        const [updatedUser, updatedHospital] = await Promise.all([
            // Verify email and mark as approved
            prisma.user.update({
                where: { id: hospitalUser.userId },
                data: {
                    emailVerified: new Date(),
                },
            }),
            // Mark hospital as partner
            prisma.hospital.update({
                where: { id: hospitalUser.hospitalId },
                data: {
                    isPartner: true,
                },
            }),
        ]);

        // Generate verification token if not already verified (for email)
        let token = null;
        if (!hospitalUser.user.emailVerified) {
            token = await createVerificationToken(hospitalUser.user.email!, 'email');
        }

        // Send approval email to hospital user
        try {
            const approvalEmailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🎉 Registration Approved!</h1>
                        </div>
                        <div class="content">
                            <p>Dear ${hospitalUser.user.name || 'Hospital Partner'},</p>
                            <p>Great news! Your hospital registration has been approved by our admin team.</p>
                            <div class="info-box">
                                <p><strong>Hospital:</strong> ${hospitalUser.hospital.name}</p>
                                <p><strong>City:</strong> ${hospitalUser.hospital.city}</p>
                                <p><strong>Your Role:</strong> ${hospitalUser.role}</p>
                            </div>
                            ${token ? `
                                <p>Please verify your email address to complete your account setup:</p>
                                <p style="text-align: center;">
                                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/verify-email?token=${token}&email=${encodeURIComponent(hospitalUser.user.email!)}" class="button">Verify Email Address</a>
                                </p>
                            ` : ''}
                            <p>You can now log in to the hospital portal and start managing cases, submitting quotes, and collaborating with patients.</p>
                            <p style="text-align: center; margin-top: 30px;">
                                <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/login" class="button">Log In to Hospital Portal</a>
                            </p>
                            <p>If you have any questions, please don't hesitate to contact our support team.</p>
                            <p>Best regards,<br>The AstraVeda Global Care Team</p>
                        </div>
                        <div class="footer">
                            <p>This is an automated email. Please do not reply directly to this message.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            await sendEmail(
                hospitalUser.user.email!,
                'Hospital Registration Approved - AstraVeda Global Care',
                approvalEmailHtml
            );
        } catch (emailError) {
            console.error('Error sending approval email:', emailError);
            // Don't fail if email fails
        }

        return NextResponse.json({
            success: true,
            message: 'Registration approved successfully',
            user: updatedUser,
            hospital: updatedHospital,
        });
    } catch (error: any) {
        console.error('Error approving registration:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

