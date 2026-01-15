import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import loginRouter from './login';
import registerRouter from './register';
import changePasswordRouter from './change-password';
import verifyPasswordRouter from './verify-password';

const router = Router();

// Auth routes
router.use('/login', loginRouter);
router.use('/register', registerRouter);
router.use('/change-password', changePasswordRouter);
router.use('/verify-password', verifyPasswordRouter);

/**
 * POST /api/auth/logout
 * User logout
 */
router.post('/logout', authenticate, async (req: any, res) => {
    try {
        const userId = req.user?.id;

        if (userId) {
            // Delete all sessions for this user from database (if using database sessions)
            // Note: With JWT strategy, tokens can't be invalidated server-side without a blacklist
            // The client should discard the token after logout
            try {
                await prisma.session.deleteMany({
                    where: { userId },
                });
            } catch (sessionError) {
                // Session deletion is optional - JWT tokens are stateless
                // Log but don't fail the logout
                console.log('Note: Could not delete sessions (may be using JWT strategy)');
            }
        }

        // Return success - client should clear token from storage
        res.json({
            message: 'Logout successful',
            success: true,
        });
    } catch (error: any) {
        console.error('Error during logout:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
});

/**
 * GET /api/auth/me
 * Get current user
 */
router.get('/me', authenticate, async (req: any, res) => {
    try {
        // Get user from database for complete profile
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                emailVerified: true,
                profileCompleted: true,
                preferredLanguage: true,
                phone: true,
                country: true,
                city: true,
            },
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Add doctor-specific compliance info
        let fullUser: any = { ...user };
        if (user.role === 'DOCTOR') {
            const doctor = await prisma.doctor.findFirst({
                where: { userId: user.id },
                select: {
                    hasAcceptedDisclaimer: true,
                    lastComplianceAcknowledge: true
                }
            });
            if (doctor) {
                fullUser.hasAcceptedDisclaimer = doctor.hasAcceptedDisclaimer;
                fullUser.lastComplianceAcknowledge = doctor.lastComplianceAcknowledge;
            }
        }

        res.json({ user: fullUser });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
