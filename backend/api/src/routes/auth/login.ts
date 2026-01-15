import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { generateToken } from '@medical-tourism-project/shared-auth';
import { ROLES } from '@medical-tourism-project/shared-constants';

const router = Router();

interface LoginRequest {
    email: string;
    password: string;
}

/**
 * POST /api/auth/login
 * User login with email and password
 */
router.post('/', async (req: Request<{}, {}, LoginRequest>, res: Response) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                password: true,
                emailVerified: true,
                profileCompleted: true,
                preferredLanguage: true,
            },
        });

        if (!user || !user.password) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate JWT token
        const token = generateToken({
            id: user.id,
            email: user.email || '',
            role: user.role as any,
            name: user.name || undefined,
            emailVerified: user.emailVerified ?? undefined,
            profileCompleted: user.profileCompleted ?? undefined,
            preferredLanguage: user.preferredLanguage || undefined,
        });

        // Return user data and token
        res.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                emailVerified: user.emailVerified,
                profileCompleted: user.profileCompleted,
                preferredLanguage: user.preferredLanguage,
            },
            token,
        });
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
