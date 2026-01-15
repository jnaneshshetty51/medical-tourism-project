import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';
import { createVerificationToken, sendVerificationEmail } from '@/lib/auth-utils';

export async function POST(req: Request) {
    try {
        const { name, email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Validate password strength
        if (password.length < 6) {
            return NextResponse.json(
                { message: 'Password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: 'User already exists' },
                { status: 400 }
            );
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
            await sendVerificationEmail(email, name, token);
        } catch (emailError) {
            console.error('Error sending verification email:', emailError);
            // Don't fail registration if email fails, but log it
        }

        return NextResponse.json(
            {
                message: 'Account created successfully! You can now log in.',
                userId: user.id,
                requiresVerification: false,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
