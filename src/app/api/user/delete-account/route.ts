import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { password, reason } = await req.json();

        if (!password) {
            return NextResponse.json({ error: 'Password is required' }, { status: 400 });
        }

        // Get user with password
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { id: true, password: true, email: true },
        });

        if (!user || !user.password) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
        }

        // Check if user is a hospital user
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: user.id },
            include: {
                hospital: {
                    include: {
                        hospitalUsers: true,
                    },
                },
            },
        });

        // If this is the only coordinator/admin for the hospital, prevent deletion
        if (hospitalUser) {
            const coordinators = hospitalUser.hospital.hospitalUsers.filter(
                (hu) => hu.role === 'COORDINATOR' || hu.role === 'ADMIN'
            );
            if (coordinators.length === 1 && coordinators[0].userId === user.id) {
                return NextResponse.json(
                    {
                        error:
                            'Cannot delete account. You are the only coordinator/admin for this hospital. Please assign another coordinator first.',
                    },
                    { status: 400 }
                );
            }
        }

        // Soft delete: Mark user as deleted instead of hard delete
        // This preserves data integrity and allows for potential recovery
        await prisma.user.update({
            where: { id: user.id },
            data: {
                email: `deleted_${Date.now()}_${user.email}`,
                isActive: false,
                deletedAt: new Date(),
                // Store deletion reason if provided
                ...(reason && {
                    metadata: {
                        deletionReason: reason,
                        deletedAt: new Date().toISOString(),
                    },
                }),
            },
        });

        // Delete all sessions
        await prisma.session.deleteMany({
            where: { userId: user.id },
        });

        // If hospital user, mark as inactive
        if (hospitalUser) {
            await prisma.hospitalUser.update({
                where: { id: hospitalUser.id },
                data: { isActive: false },
            });
        }

        return NextResponse.json({
            success: true,
            message: 'Account deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting account:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
