import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { authenticate } from '../../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

/**
 * POST /api/auth/change-password
 * Change user password
 * Invalidates all existing sessions when password is changed
 */
router.post('/', authenticate, async (req: Request<{}, {}, ChangePasswordRequest>, res: Response) => {
    try {
        const userId = (req as any).user?.id;

        if (!userId) {
            return res.status(401).json({
                error: 'Unauthorized',
            });
        }

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                error: 'Current password and new password are required',
            });
        }

        // Validate new password strength
        if (newPassword.length < 6) {
            return res.status(400).json({
                error: 'New password must be at least 6 characters long',
            });
        }

        // Get user with password
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                password: true,
            },
        });

        if (!user || !user.password) {
            return res.status(404).json({
                error: 'User not found or password not set',
            });
        }

        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isCurrentPasswordValid) {
            return res.status(401).json({
                error: 'Current password is incorrect',
            });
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

        res.json({
            success: true,
            message: 'Password changed successfully. Please log in again.',
        });
    } catch (error: any) {
        console.error('Error changing password:', error);
        res.status(500).json({
            error: 'Internal server error',
        });
    }
});

export default router;
