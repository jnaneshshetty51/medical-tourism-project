import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

// POST invite team member
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            select: { hospitalId: true, role: true },
        });

        if (!hospitalUser || hospitalUser.role !== 'COORDINATOR') {
            return NextResponse.json(
                { error: 'Only coordinators can invite team members' },
                { status: 403 }
            );
        }

        const { email, role = 'LIAISON' } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: 'Email is required' },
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
        const inviteToken = Math.random().toString(36).substring(2, 15);
        const inviteLink = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/hospital/register?token=${inviteToken}&hospitalId=${hospitalUser.hospitalId}&role=${role}`;

        try {
            await sendEmail(
                email,
                'Invitation to Join Hospital Team',
                `
                    <h2>You've been invited to join our hospital team</h2>
                    <p>Click the link below to accept the invitation:</p>
                    <p><a href="${inviteLink}">Accept Invitation</a></p>
                    <p>This invitation will expire in 7 days.</p>
                `
            );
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












