import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

interface VerifyPasswordRequest {
    email: string;
    password: string;
}

/**
 * POST /api/auth/verify-password
 * Verify user password (for 2FA or pre-login checks)
 */
router.post('/', async (req: Request<{}, {}, VerifyPasswordRequest>, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'Email and password are required',
            });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                password: true,
                emailVerified: true,
                twoFactorEnabled: true,
            },
        });

        if (!user || !user.password) {
            return res.status(401).json({
                error: 'Invalid email or password',
            });
        }

        /*
        if (!user.emailVerified) {
            return res.status(401).json({ error: 'EMAIL_NOT_VERIFIED' });
        }
        */

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                error: 'Invalid email or password',
            });
        }

        res.json({
            success: true,
            requires2FA: user.twoFactorEnabled || false,
        });
    } catch (error: any) {
        console.error('Error verifying password:', error);
        res.status(500).json({
            error: 'Internal server error',
        });
    }
});

export default router;
