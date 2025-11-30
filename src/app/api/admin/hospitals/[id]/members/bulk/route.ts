import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

/**
 * POST - Bulk create/add users to hospital
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: hospitalId } = await params;
        const body = await request.json();
        const { users } = body; // Array of { email, name, phone, role }

        if (!Array.isArray(users) || users.length === 0) {
            return NextResponse.json(
                { error: 'Users array is required and must not be empty' },
                { status: 400 }
            );
        }

        const hospital = await prisma.hospital.findUnique({ where: { id: hospitalId } });
        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const results = {
            created: [] as any[],
            added: [] as any[],
            errors: [] as any[],
        };

        for (const userData of users) {
            const { email, name, phone, role = 'COORDINATOR' } = userData;

            if (!email) {
                results.errors.push({ email, error: 'Email is required' });
                continue;
            }

            try {
                // Check if user exists
                let user = await prisma.user.findUnique({ where: { email } });

                // Create user if doesn't exist
                if (!user) {
                    if (!name) {
                        results.errors.push({ email, error: 'Name is required for new users' });
                        continue;
                    }

                    // Generate random password
                    const randomPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
                    const hashedPassword = await bcrypt.hash(randomPassword, 10);

                    user = await prisma.user.create({
                        data: {
                            name,
                            email,
                            phone: phone || null,
                            password: hashedPassword,
                            role: 'HOSPITAL',
                            emailVerified: null,
                        },
                    });

                    results.created.push({ email, userId: user.id });
                }

                // Check if already a member
                const existingMember = await prisma.hospitalUser.findUnique({
                    where: { userId: user.id },
                });

                if (existingMember) {
                    if (existingMember.hospitalId === hospitalId) {
                        // Already a member of this hospital
                        results.errors.push({ email, error: 'User is already a member of this hospital' });
                        continue;
                    } else {
                        // Update to this hospital
                        await prisma.hospitalUser.update({
                            where: { userId: user.id },
                            data: { hospitalId, role },
                        });
                        results.added.push({ email, userId: user.id, updated: true });
                        continue;
                    }
                }

                // Add to hospital
                const membership = await prisma.hospitalUser.create({
                    data: {
                        userId: user.id,
                        hospitalId,
                        role,
                    },
                    include: {
                        user: {
                            select: { id: true, name: true, email: true },
                        },
                    },
                });

                results.added.push({ email, userId: user.id, membership });

                // Update user role if needed
                if (user.role !== 'HOSPITAL') {
                    await prisma.user.update({
                        where: { id: user.id },
                        data: { role: 'HOSPITAL' },
                    });
                }
            } catch (error: any) {
                results.errors.push({
                    email,
                    error: error.message || 'Unknown error',
                });
            }
        }

        return NextResponse.json({
            success: true,
            summary: {
                total: users.length,
                created: results.created.length,
                added: results.added.length,
                errors: results.errors.length,
            },
            results,
        });
    } catch (error: any) {
        console.error('Error bulk adding members:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

