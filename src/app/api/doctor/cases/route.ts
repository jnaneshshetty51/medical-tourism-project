import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'DOCTOR') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find the doctor record associated with this user
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Find assignments for this doctor
        const assignments = await prisma.caseAssignment.findMany({
            where: { doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                country: true,
                            },
                        },
                    },
                },
            },
            orderBy: { assignedAt: 'desc' },
        });

        // Flatten the response for easier consumption in the dashboard
        const cases = assignments.map(a => ({
            assignmentId: a.id,
            role: a.role,
            assignmentStatus: a.status,
            assignedAt: a.assignedAt,
            notes: a.notes,
            ...a.case,
            hospitalName: doctor.hospital.name,
        }));

        return NextResponse.json({ cases });
    } catch (error: any) {
        console.error('Error fetching doctor cases:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
