import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma, createVerificationToken, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

interface RegisterRequest {
    name?: string;
    email: string;
    password: string;
}

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/', async (req: Request<{}, {}, RegisterRequest>, res: Response) => {
    try {
        const { name, email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Missing required fields',
            });
        }

        // Validate password strength
        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters long',
            });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists',
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user (email not verified yet)
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: 'PATIENT',
                emailVerified: new Date(), // Automatically verify email for dev convenience
            },
        });

        // Generate verification token
        const token = await createVerificationToken(email, 'email');

        // Send verification email
        try {
            const verificationUrl = `${process.env.NEXTAUTH_URL || process.env.APP_URL || 'http://localhost:3000'}/verify-email?token=${token}&email=${encodeURIComponent(email)}`;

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
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Welcome to AstraVeda Global Care</h1>
                        </div>
                        <div class="content">
                            <p>Dear ${name || 'User'},</p>
                            <p>Thank you for registering with AstraVeda Global Care!</p>
                            <p>Please verify your email address to activate your account:</p>
                            <p style="text-align: center;">
                                <a href="${verificationUrl}" class="button">Verify Email Address</a>
                            </p>
                            <p>Or copy and paste this link into your browser:</p>
                            <p style="word-break: break-all; background: #e5e7eb; padding: 10px; border-radius: 4px; font-family: monospace; font-size: 12px;">${verificationUrl}</p>
                            <p style="font-size: 14px; color: #6b7280;">This verification link will expire in 24 hours.</p>
                            <p>Best regards,<br>The AstraVeda Global Care Team</p>
                        </div>
                        <div class="footer">
                            <p>This is an automated email. Please do not reply directly to this message.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            await sendEmail({
                to: email,
                subject: 'Verify Your Email - AstraVeda Global Care',
                html: emailHtml,
            });
        } catch (emailError) {
            console.error('Error sending verification email:', emailError);
            // Don't fail registration if email fails, but log it
        }

        res.status(201).json({
            message: 'Account created successfully! You can now log in.',
            userId: user.id,
            requiresVerification: false,
        });
    } catch (error: any) {
        console.error('Registration error:', error);
        res.status(500).json({
            message: 'Internal server error',
        });
    }
});

export default router;
