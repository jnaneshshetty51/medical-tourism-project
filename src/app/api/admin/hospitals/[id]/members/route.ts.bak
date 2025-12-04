import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * GET - Fetch all members of a hospital
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: hospitalId } = await params;

        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { id: true, name: true },
        });

        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const members = await prisma.hospitalUser.findMany({
            where: { hospitalId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        role: true,
                        emailVerified: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({
            hospital,
            members: members.map(m => ({
                id: m.id,
                userId: m.userId,
                role: m.role,
                user: m.user,
                createdAt: m.createdAt,
            })),
        });
    } catch (error) {
        console.error('Error fetching hospital members:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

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
        const { email, role = 'COORDINATOR', name, phone } = body;

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        const hospital = await prisma.hospital.findUnique({ where: { id: hospitalId } });
        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        let user = await prisma.user.findUnique({ where: { email } });
        
        // If user doesn't exist and name is provided, create the user
        if (!user && name) {
            // Generate a random password (user will need to reset it)
            const bcrypt = require('bcryptjs');
            const randomPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);

            user = await prisma.user.create({
                data: {
                    name,
                    email,
                    phone: phone || null,
                    password: hashedPassword,
                    role: 'HOSPITAL',
                    emailVerified: null, // Will need email verification
                },
            });
        } else if (!user) {
            return NextResponse.json({ 
                error: 'User not found. Please provide name to create a new user account.' 
            }, { status: 404 });
        }

        if (user.role !== 'HOSPITAL') {
            await prisma.user.update({
                where: { id: user.id },
                data: { role: 'HOSPITAL' },
            });
        }

        const membership = await prisma.hospitalUser.upsert({
            where: { userId: user.id },
            update: { hospitalId, role },
            create: { userId: user.id, hospitalId, role },
            include: {
                user: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
        });

        return NextResponse.json({ membership });
    } catch (error) {
        console.error('Error adding hospital member:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: hospitalId } = await params;
        const { searchParams } = new URL(request.url);
        const memberId = searchParams.get('memberId');

        if (!memberId) {
            return NextResponse.json({ error: 'memberId is required' }, { status: 400 });
        }

        const membership = await prisma.hospitalUser.findUnique({ where: { id: memberId } });
        if (!membership || membership.hospitalId !== hospitalId) {
            return NextResponse.json({ error: 'Member not found' }, { status: 404 });
        }

        await prisma.hospitalUser.delete({ where: { id: memberId } });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error removing hospital member:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

