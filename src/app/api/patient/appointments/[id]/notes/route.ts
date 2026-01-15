import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { preAppointmentNotes, postAppointmentNotes } = await request.json();

        // Get appointment and verify ownership
        const appointment = await prisma.appointment.findUnique({
            where: { id },
            include: {
                case: true,
            },
        });

        if (!appointment) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        if (appointment.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Update notes
        const updatedAppointment = await prisma.appointment.update({
            where: { id },
            data: {
                preAppointmentNotes: preAppointmentNotes !== undefined ? preAppointmentNotes : appointment.preAppointmentNotes,
                postAppointmentNotes: postAppointmentNotes !== undefined ? postAppointmentNotes : appointment.postAppointmentNotes,
            },
        });

        return NextResponse.json({ appointment: updatedAppointment });
    } catch (error) {
        console.error('Error updating appointment notes:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

