import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/appointments/[id]
 * Get a single appointment by ID for the authenticated doctor
 */
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json({ error: 'Forbidden - Doctor access required' }, { status: 403 });
        }

        const doctor = await prisma.doctor.findFirst({
            where: { userId: session!.user!.id },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        const appointment = await prisma.appointment.findFirst({
            where: {
                id: params.id,
                doctorId: doctor.id,
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: { id: true, name: true, email: true },
                        },
                    },
                },
            },
        });

        if (!appointment) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        return NextResponse.json({ appointment });
    } catch (error) {
        console.error('Error fetching appointment:', error);
        return NextResponse.json({ error: 'Failed to fetch appointment' }, { status: 500 });
    }
}

/**
 * PATCH /api/doctor/appointments/[id]
 * Update appointment — used for saving post-call notes
 * Body: { postCallNotes: string }
 */
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json({ error: 'Forbidden - Doctor access required' }, { status: 403 });
        }

        const doctor = await prisma.doctor.findFirst({
            where: { userId: session!.user!.id },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Verify the appointment belongs to this doctor
        const existing = await prisma.appointment.findFirst({
            where: { id: params.id, doctorId: doctor.id },
        });

        if (!existing) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        const body = await request.json();
        const { postCallNotes, status } = body;

        const updateData: any = {};
        if (postCallNotes !== undefined) updateData.postCallNotes = postCallNotes;
        if (status !== undefined) updateData.status = status;

        const appointment = await prisma.appointment.update({
            where: { id: params.id },
            data: updateData,
            include: {
                case: {
                    include: {
                        patient: {
                            select: { id: true, name: true, email: true },
                        },
                    },
                },
            },
        });

        return NextResponse.json({ appointment, success: true });
    } catch (error) {
        console.error('Error updating appointment:', error);
        return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 });
    }
}
