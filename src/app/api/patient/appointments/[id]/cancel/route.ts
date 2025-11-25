import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { reason } = await request.json();

        // Get appointment and verify ownership
        const appointment = await prisma.appointment.findUnique({
            where: { id },
            include: {
                case: true,
                timeSlot: true,
            },
        });

        if (!appointment) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        if (appointment.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        if (appointment.status === 'CANCELLED') {
            return NextResponse.json(
                { error: 'Appointment is already cancelled' },
                { status: 400 }
            );
        }

        // Free up time slot
        if (appointment.timeSlotId) {
            await prisma.availableTimeSlot.update({
                where: { id: appointment.timeSlotId },
                data: { isAvailable: true, appointmentId: null },
            });
        }

        // Cancel appointment
        const cancelledAppointment = await prisma.appointment.update({
            where: { id },
            data: {
                status: 'CANCELLED',
                cancelledAt: new Date(),
                cancellationReason: reason || null,
                cancelledBy: session.user.id,
            },
        });

        // Log history
        await logCaseHistory(
            appointment.caseId,
            'APPOINTMENT_CANCELLED',
            `Appointment cancelled${reason ? `. Reason: ${reason}` : ''}`,
            session.user.id
        );

        return NextResponse.json({ appointment: cancelledAppointment });
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

