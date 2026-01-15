import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';
import { createVerificationToken, sendHospitalWelcomeEmail } from '@/lib/auth-utils';
import { sendEmail } from '@/lib/email';

export async function POST(req: Request) {
    try {
        const { 
            name, 
            email, 
            password, 
            phone, 
            hospitalName, 
            hospitalCity, 
            hospitalWebsite, 
            hospitalAddress,
            role = 'COORDINATOR'
        } = await req.json();

        // Validate required fields
        if (!email || !password || !name || !phone || !hospitalName || !hospitalCity) {
            return NextResponse.json(
                { message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Validate password strength
        if (password.length < 8) {
            return NextResponse.json(
                { message: 'Password must be at least 8 characters long' },
                { status: 400 }
            );
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: 'An account with this email already exists' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if hospital exists (by name and city)
        let hospital = await prisma.hospital.findFirst({
            where: {
                name: hospitalName,
                city: hospitalCity,
            },
        });

        // Create or update hospital if it doesn't exist
        if (!hospital) {
            // Generate slug from hospital name
            const slug = hospitalName
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
            
            // Ensure unique slug
            let finalSlug = slug;
            let counter = 1;
            while (await prisma.hospital.findUnique({ where: { slug: finalSlug } })) {
                finalSlug = `${slug}-${counter}`;
                counter++;
            }

            hospital = await prisma.hospital.create({
                data: {
                    name: hospitalName,
                    slug: finalSlug,
                    city: hospitalCity,
                    websiteUrl: hospitalWebsite || null,
                    overview: hospitalAddress || null,
                    isPartner: false, // Will be set to true after approval
                },
            });
        }

        // Create user with HOSPITAL role (pending approval)
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                phone,
                role: 'HOSPITAL',
                emailVerified: null, // Will be verified after approval
            },
        });

        // Create hospital registration record (for tracking pending approvals)
        await prisma.hospitalUser.create({
            data: {
                userId: user.id,
                hospitalId: hospital.id,
                role,
            },
        });

        // Generate email verification token
        const token = await createVerificationToken(email, 'email');

        // Send hospital welcome email with verification link
        try {
            await sendHospitalWelcomeEmail(email, name, hospitalName, token);
        } catch (emailError) {
            console.error('Error sending welcome email:', emailError);
            // Fallback to generic verification email if hospital-specific one fails
            try {
                const { sendVerificationEmail } = await import('@/lib/auth-utils');
                await sendVerificationEmail(email, name, token);
            } catch (fallbackError) {
                console.error('Error sending fallback verification email:', fallbackError);
            }
        }

        // Notify admins about new hospital registration
        try {
            const admins = await prisma.user.findMany({
                where: {
                    role: { in: ['SUPER_ADMIN', 'STAFF'] },
                    emailVerified: { not: null },
                },
                select: {
                    email: true,
                    name: true,
                },
            });

            const adminEmails = admins.filter(a => a.email).map(a => a.email!);

            if (adminEmails.length > 0) {
                const adminEmailHtml = `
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
                            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
                            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h1>New Hospital Registration Request</h1>
                            </div>
                            <div class="content">
                                <p>A new hospital partner has submitted a registration request.</p>
                                <div class="info-box">
                                    <p><strong>Hospital Details:</strong></p>
                                    <p><strong>Hospital Name:</strong> ${hospitalName}</p>
                                    <p><strong>City:</strong> ${hospitalCity}</p>
                                    ${hospitalAddress ? `<p><strong>Address:</strong> ${hospitalAddress}</p>` : ''}
                                    ${hospitalWebsite ? `<p><strong>Website:</strong> <a href="${hospitalWebsite}">${hospitalWebsite}</a></p>` : ''}
                                </div>
                                <div class="info-box">
                                    <p><strong>Contact Person:</strong></p>
                                    <p><strong>Name:</strong> ${name}</p>
                                    <p><strong>Email:</strong> ${email}</p>
                                    <p><strong>Phone:</strong> ${phone}</p>
                                    <p><strong>Role:</strong> ${role}</p>
                                </div>
                                <p style="text-align: center;">
                                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/hospitals/registrations" class="button">Review Registration</a>
                                </p>
                                <p>Please review and approve this registration to enable access to the hospital portal.</p>
                            </div>
                            <div class="footer">
                                <p>This is an automated email from the AstraVeda Global Care system.</p>
                            </div>
                        </div>
                    </body>
                    </html>
                `;

                // Send email to all admins
                await Promise.all(
                    adminEmails.map(adminEmail =>
                        sendEmail(
                            adminEmail,
                            `New Hospital Registration: ${hospitalName}`,
                            adminEmailHtml
                        ).catch(err => console.error(`Failed to send email to ${adminEmail}:`, err))
                    )
                );
            }
        } catch (adminEmailError) {
            console.error('Error notifying admins:', adminEmailError);
            // Don't fail registration if admin notification fails
        }

        return NextResponse.json(
            {
                message: 'Registration submitted successfully. Please check your email to verify your account. Our admin team will review your registration and notify you once approved.',
                userId: user.id,
                hospitalId: hospital.id,
                requiresVerification: true,
                requiresApproval: true,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Hospital registration error:', error);
        
        // Handle unique constraint violations
        if (error.code === 'P2002') {
            return NextResponse.json(
                { message: 'An account with this email already exists' },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { message: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

