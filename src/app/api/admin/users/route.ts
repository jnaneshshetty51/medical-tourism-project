import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createVerificationToken, sendAdminWelcomeEmail } from '@/lib/auth-utils';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');
        const role = searchParams.get('role');

        const where: Prisma.UserWhereInput = {
            role: { in: ['SUPER_ADMIN', 'STAFF'] },
        };

        if (role && role !== 'all') {
            where.role = role as 'SUPER_ADMIN' | 'STAFF';
        }

        if (search) {
            where.OR = [
                { name: { contains: search } },
                { email: { contains: search } },
            ];
        }

        const users = await prisma.user.findMany({
            where,
            include: {
                _count: {
                    select: {
                        assignedCases: true,
                        createdCases: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({ users });
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, email, password, role, phone } = body;

        // Validate required fields
        if (!name || !email || !password || !role) {
            return NextResponse.json(
                { error: 'Name, email, password, and role are required' },
                { status: 400 }
            );
        }

        // Validate role
        if (!['SUPER_ADMIN', 'STAFF'].includes(role)) {
            return NextResponse.json(
                { error: 'Invalid role. Must be SUPER_ADMIN or STAFF' },
                { status: 400 }
            );
        }

        // Check if email already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'A user with this email already exists' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create the user (email not verified yet)
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role as 'SUPER_ADMIN' | 'STAFF',
                phone: phone || null,
                emailVerified: null, // Require email verification
            },
            include: {
                _count: {
                    select: {
                        assignedCases: true,
                        createdCases: true,
                    },
                },
            },
        });

        // Generate verification token
        const token = await createVerificationToken(email, 'email');

        // Send welcome email with verification link
        try {
            await sendAdminWelcomeEmail(email, name, token, role);
        } catch (emailError) {
            console.error('Error sending welcome email:', emailError);
            // Don't fail user creation if email fails, but log it
        }

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json({
            user: userWithoutPassword,
            requiresVerification: true,
            message: 'Admin user created successfully. Verification email sent.'
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating user:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

