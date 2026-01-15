import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/hospital/team/invite
 * Invite a team member to the hospital
 */
router.post('/invite', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
            select: { hospitalId: true, role: true },
        });

        if (!hospitalUser) {
            return res.status(404).json({ error: 'Hospital not found' });
        }

        if (hospitalUser.role !== 'COORDINATOR') {
            return res.status(403).json({
                error: 'Only coordinators can invite team members',
            });
        }

        const { email, role = 'LIAISON' } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            // Check if already a member
            const existingMember = await prisma.hospitalUser.findUnique({
                where: { userId: existingUser.id },
            });

            if (existingMember && existingMember.hospitalId === hospitalUser.hospitalId) {
                return res.status(400).json({
                    error: 'User is already a team member',
                });
            }
        }

        // Send invitation email
        const inviteToken = Math.random().toString(36).substring(2, 15);
        const inviteLink = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/hospital/register?token=${inviteToken}&hospitalId=${hospitalUser.hospitalId}&role=${role}`;

        try {
            await sendEmail({
                to: email,
                subject: 'Invitation to Join Hospital Team',
                html: `
                    <h2>You've been invited to join our hospital team</h2>
                    <p>Click the link below to accept the invitation:</p>
                    <p><a href="${inviteLink}">Accept Invitation</a></p>
                    <p>This invitation will expire in 7 days.</p>
                `,
            });
        } catch (emailError) {
            console.error('Error sending invitation email:', emailError);
            // Continue even if email fails
        }

        res.json({ success: true, inviteLink });
    } catch (error: any) {
        console.error('Error inviting team member:', error);
        res.status(500).json({ error: 'Failed to send invitation' });
    }
});

export default router;
