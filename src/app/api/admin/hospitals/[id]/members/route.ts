import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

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
        const { email, role = 'COORDINATOR' } = body;

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        const hospital = await prisma.hospital.findUnique({ where: { id: hospitalId } });
        if (!hospital) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return NextResponse.json({ error: 'User not found. Create the user account first.' }, { status: 404 });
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

