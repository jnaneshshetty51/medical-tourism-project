import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: userId } = await params;
        const body = await request.json();
        const { override } = body;

        if (typeof override !== 'boolean') {
            return NextResponse.json({ error: 'Override status must be a boolean' }, { status: 400 });
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { profileOverride: override },
        });

        return NextResponse.json({
            success: true,
            profileOverride: updatedUser.profileOverride
        });
    } catch (error) {
        console.error('Error toggling profile override:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
