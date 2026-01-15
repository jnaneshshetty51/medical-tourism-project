import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { verifyToken, deleteVerificationToken } from '@/lib/auth-utils';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (!token || !email) {
        return NextResponse.json(
            { message: 'Token and email are required' },
            { status: 400 }
        );
    }

    try {
        // Verify the token
        const isValid = await verifyToken(email, token, 'email');

        if (!isValid) {
            return NextResponse.json(
                { message: 'Invalid or expired verification token' },
                { status: 400 }
            );
        }

        // Update user's email verification status
        const user = await prisma.user.update({
            where: { email },
            data: { emailVerified: new Date() },
            select: {
                id: true,
                role: true,
            },
        });

        // Delete the used token
        await deleteVerificationToken(email, 'email');

        return NextResponse.json(
            { 
                message: 'Email verified successfully',
                verified: true,
                role: user.role,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Email verification error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json(
                { message: 'Email is required' },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return NextResponse.json(
                { message: 'User not found' },
                { status: 404 }
            );
        }

        if (user.emailVerified) {
            return NextResponse.json(
                { message: 'Email already verified' },
                { status: 400 }
            );
        }

        // Generate new verification token
        const { createVerificationToken, sendVerificationEmail, sendHospitalWelcomeEmail } = await import('@/lib/auth-utils');
        const token = await createVerificationToken(email, 'email');
        
        // Send hospital-specific welcome email if user is a hospital user
        if (user.role === 'HOSPITAL') {
            // Get hospital info for the welcome email
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId: user.id },
                include: { hospital: true },
            });
            
            if (hospitalUser) {
                await sendHospitalWelcomeEmail(email, user.name, hospitalUser.hospital.name, token);
            } else {
                // Fallback to generic email
                await sendVerificationEmail(email, user.name, token);
            }
        } else {
            await sendVerificationEmail(email, user.name, token);
        }

        return NextResponse.json(
            { message: 'Verification email sent successfully' },
            { status: 200 }
        );
    } catch (error) {
        console.error('Resend verification email error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

