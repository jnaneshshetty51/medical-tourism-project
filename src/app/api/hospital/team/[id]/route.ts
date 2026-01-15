import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * PATCH - Update team member role (only coordinators can do this)
 */
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId, membership } = hospitalContext;
        const { id: memberId } = await params;
        const body = await req.json();
        const { role } = body;

        // Only coordinators can manage team members
        if (membership.role !== 'COORDINATOR') {
            return NextResponse.json(
                { error: 'Only coordinators can manage team members' },
                { status: 403 }
            );
        }

        // Validate role
        const validRoles = ['COORDINATOR', 'BILLING', 'LIAISON'];
        if (!role || !validRoles.includes(role)) {
            return NextResponse.json(
                { error: 'Invalid role. Must be one of: COORDINATOR, BILLING, LIAISON' },
                { status: 400 }
            );
        }

        // Get the team member
        const teamMember = await prisma.hospitalUser.findUnique({
            where: { id: memberId },
            include: { user: true },
        });

        if (!teamMember) {
            return NextResponse.json({ error: 'Team member not found' }, { status: 404 });
        }

        // Verify the team member belongs to the same hospital
        if (teamMember.hospitalId !== hospitalId) {
            return NextResponse.json(
                { error: 'Team member does not belong to your hospital' },
                { status: 403 }
            );
        }

        // Prevent removing the last coordinator
        if (role !== 'COORDINATOR' && teamMember.role === 'COORDINATOR') {
            const coordinatorCount = await prisma.hospitalUser.count({
                where: {
                    hospitalId,
                    role: 'COORDINATOR',
                },
            });

            if (coordinatorCount <= 1) {
                return NextResponse.json(
                    { error: 'Cannot remove the last coordinator from the hospital' },
                    { status: 400 }
                );
            }
        }

        // Update the role
        const updated = await prisma.hospitalUser.update({
            where: { id: memberId },
            data: { role },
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
        });

        return NextResponse.json({
            teamMember: {
                id: updated.id,
                userId: updated.userId,
                role: updated.role,
                name: updated.user.name,
                email: updated.user.email,
                image: updated.user.image,
                emailVerified: updated.user.emailVerified,
                joinedAt: updated.createdAt,
                userCreatedAt: updated.user.createdAt,
            },
        });
    } catch (error) {
        console.error('Error updating team member:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * DELETE - Remove team member from hospital (only coordinators can do this)
 */
export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId, membership } = hospitalContext;
        const { id: memberId } = await params;

        // Only coordinators can remove team members
        if (membership.role !== 'COORDINATOR') {
            return NextResponse.json(
                { error: 'Only coordinators can remove team members' },
                { status: 403 }
            );
        }

        // Get the team member
        const teamMember = await prisma.hospitalUser.findUnique({
            where: { id: memberId },
        });

        if (!teamMember) {
            return NextResponse.json({ error: 'Team member not found' }, { status: 404 });
        }

        // Verify the team member belongs to the same hospital
        if (teamMember.hospitalId !== hospitalId) {
            return NextResponse.json(
                { error: 'Team member does not belong to your hospital' },
                { status: 403 }
            );
        }

        // Prevent removing yourself
        if (teamMember.userId === membership.userId) {
            return NextResponse.json(
                { error: 'Cannot remove yourself from the team' },
                { status: 400 }
            );
        }

        // Prevent removing the last coordinator
        if (teamMember.role === 'COORDINATOR') {
            const coordinatorCount = await prisma.hospitalUser.count({
                where: {
                    hospitalId,
                    role: 'COORDINATOR',
                },
            });

            if (coordinatorCount <= 1) {
                return NextResponse.json(
                    { error: 'Cannot remove the last coordinator from the hospital' },
                    { status: 400 }
                );
            }
        }

        // Remove the team member
        await prisma.hospitalUser.delete({
            where: { id: memberId },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error removing team member:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

