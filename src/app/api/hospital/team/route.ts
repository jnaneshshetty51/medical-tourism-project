import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * GET - Fetch all team members for the hospital
 */
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId, membership } = hospitalContext;

        // Get all team members for this hospital
        const teamMembers = await prisma.hospitalUser.findMany({
            where: {
                hospitalId,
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

        return NextResponse.json({
            teamMembers: teamMembers.map(member => ({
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
            currentUserRole: membership.role,
        });
    } catch (error) {
        console.error('Error fetching hospital team:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

