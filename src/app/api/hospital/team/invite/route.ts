import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';

// POST invite team member
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: {
                hospital: {
                    select: { name: true },
                },
            },
        });

        if (!hospitalUser || hospitalUser.role !== 'COORDINATOR') {
            return NextResponse.json(
                { error: 'Only coordinators can invite team members' },
                { status: 403 }
            );
        }

        const { email, role = 'LIAISON', name, customMessage } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: 'Email is required' },
                { status: 400 }
            );
        }

        // Validate role
        const validRoles = ['COORDINATOR', 'BILLING', 'LIAISON'];
        if (role && !validRoles.includes(role)) {
            return NextResponse.json(
                { error: `Invalid role. Must be one of: ${validRoles.join(', ')}` },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            // Check if already a member
            const existingMember = await prisma.hospitalUser.findUnique({
                where: { userId: existingUser.id },
            });

            if (existingMember && existingMember.hospitalId === hospitalUser.hospitalId) {
                return NextResponse.json(
                    { error: 'User is already a team member' },
                    { status: 400 }
                );
            }
        }

        // Send invitation email
        const inviteToken = Math.random().toString(36).substring(2, 15);
        const inviteLink = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/hospital/register?token=${inviteToken}&hospitalId=${hospitalUser.hospitalId}&role=${role}`;
        const hospitalName = hospitalUser.hospital?.name || 'our hospital';
        const inviteeName = name || 'there';
        const roleLabels: Record<string, string> = {
            COORDINATOR: 'Coordinator',
            BILLING: 'Billing Specialist',
            LIAISON: 'Liaison',
        };
        const roleLabel = roleLabels[role] || role;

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
                    .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0284C7; }
                    .custom-message { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
                    .role-badge { display: inline-block; padding: 4px 12px; background: #0EA5E9; color: white; border-radius: 12px; font-size: 12px; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Team Invitation</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${inviteeName},</p>
                        <p>You've been invited to join <strong>${hospitalName}</strong> as a <span class="role-badge">${roleLabel}</span>.</p>
                        ${customMessage ? `
                            <div class="custom-message">
                                <p><strong>Personal Message:</strong></p>
                                <p>${customMessage.replace(/\n/g, '<br>')}</p>
                            </div>
                        ` : ''}
                        <div class="info-box">
                            <p><strong>What's Next?</strong></p>
                            <ol style="margin: 10px 0; padding-left: 20px;">
                                <li>Click the button below to accept the invitation</li>
                                <li>Create your account or sign in if you already have one</li>
                                <li>Start collaborating with the team</li>
                            </ol>
                        </div>
                        <p style="text-align: center;">
                            <a href="${inviteLink}" class="button">Accept Invitation</a>
                        </p>
                        <p style="font-size: 12px; color: #6b7280; text-align: center;">
                            Or copy and paste this link into your browser:<br>
                            <span style="word-break: break-all;">${inviteLink}</span>
                        </p>
                        <p style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280;">
                            <strong>Note:</strong> This invitation will expire in 7 days. If you didn't expect this invitation, you can safely ignore this email.
                        </p>
                        <p>Best regards,<br>The ${hospitalName} Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated email. Please do not reply directly to this message.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        try {
            await sendEmail(
                email,
                `Invitation to Join ${hospitalName} Team`,
                emailHtml
            );
        } catch (emailError) {
            console.error('Error sending invitation email:', emailError);
            // Continue even if email fails
        }

        return NextResponse.json({ success: true, inviteLink });
    } catch (error) {
        console.error('Error inviting team member:', error);
        return NextResponse.json(
            { error: 'Failed to send invitation' },
            { status: 500 }
        );
    }
}












