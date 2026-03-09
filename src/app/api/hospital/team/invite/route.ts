import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';
import { teamInviteEmail } from '@/lib/email-templates';

// POST invite team member
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: {
                hospital: {
                    select: { name: true },
                },
            },
        });

        if (!hospitalUser || hospitalUser.role !== 'COORDINATOR') {
            return NextResponse.json(
                { error: 'Only coordinators can invite team members' },
                { status: 403 }
            );
        }

        const { email, role = 'LIAISON', name, customMessage } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: 'Email is required' },
                { status: 400 }
            );
        }

        // Validate role
        const validRoles = ['COORDINATOR', 'BILLING', 'LIAISON'];
        if (role && !validRoles.includes(role)) {
            return NextResponse.json(
                { error: `Invalid role. Must be one of: ${validRoles.join(', ')}` },
                { status: 400 }
            );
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
                return NextResponse.json(
                    { error: 'User is already a team member' },
                    { status: 400 }
                );
            }
        }

        // Send invitation email
        const inviteToken = crypto.randomUUID().replace(/-/g, '');
        const inviteLink = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/hospital/register?token=${inviteToken}&hospitalId=${hospitalUser.hospitalId}&role=${role}`;
        const hospitalName = hospitalUser.hospital?.name || 'our hospital';
        const inviteeName = name || 'there';
        const roleLabels: Record<string, string> = {
            COORDINATOR: 'Coordinator',
            BILLING: 'Billing Specialist',
            LIAISON: 'Liaison',
        };
        const roleLabel = roleLabels[role] || role;

        const inviteTpl = teamInviteEmail({
            inviteeName,
            hospitalName,
            roleLabel,
            inviteLink,
            customMessage: customMessage || undefined,
        });

        try {
            await sendEmail(email, inviteTpl.subject, inviteTpl.html);
        } catch (emailError) {
            console.error('Error sending invitation email:', emailError);
            // Continue even if email fails
        }

        return NextResponse.json({ success: true, inviteLink });
    } catch (error) {
        console.error('Error inviting team member:', error);
        return NextResponse.json(
            { error: 'Failed to send invitation' },
            { status: 500 }
        );
    }
}












