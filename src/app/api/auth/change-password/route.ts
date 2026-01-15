import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

/**
 * POST - Change user password
 * Invalidates all existing sessions when password is changed
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user?.id) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { currentPassword, newPassword } = body;

        if (!currentPassword || !newPassword) {
            return NextResponse.json(
                { error: 'Current password and new password are required' },
                { status: 400 }
            );
        }

        // Validate new password strength
        if (newPassword.length < 6) {
            return NextResponse.json(
                { error: 'New password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        // Get user with password
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                password: true,
            },
        });

        if (!user || !user.password) {
            return NextResponse.json(
                { error: 'User not found or password not set' },
                { status: 404 }
            );
        }

        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isCurrentPasswordValid) {
            return NextResponse.json(
                { error: 'Current password is incorrect' },
                { status: 401 }
            );
        }

        // Hash new password
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        // Update password and set passwordChangedAt timestamp
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedNewPassword,
                passwordChangedAt: new Date(),
            },
        });

        // Invalidate all existing sessions by deleting them from database
        // Note: With JWT strategy, we can't directly invalidate tokens,
        // but we track passwordChangedAt in the token and check it on each request
        await prisma.session.deleteMany({
            where: { userId: user.id },
        });

        return NextResponse.json({
            success: true,
            message: 'Password changed successfully. Please log in again.',
        });
    } catch (error) {
        console.error('Error changing password:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

