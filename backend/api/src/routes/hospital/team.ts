import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/team
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital context
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Get all team members for this hospital
            const teamMembers = await prisma.hospitalUser.findMany({
                where: {
                    hospitalId: hospitalUser.hospitalId,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            image: true,
                            emailVerified: true,
                            createdAt: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'asc',
                },
            });

            return res.json({
                teamMembers: teamMembers.map((member) => ({
                    id: member.id,
                    userId: member.userId,
                    role: member.role,
                    name: member.user.name,
                    email: member.user.email,
                    image: member.user.image,
                    emailVerified: member.user.emailVerified,
                    joinedAt: member.createdAt,
                    userCreatedAt: member.user.createdAt,
                })),
                currentUserRole: hospitalUser.role,
            });
        } catch (error) {
            console.error('Error fetching hospital team:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
