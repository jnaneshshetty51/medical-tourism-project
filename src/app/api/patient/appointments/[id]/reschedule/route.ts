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
        const { date, timeSlotId, reason } = await request.json();

        if (!date) {
            return NextResponse.json({ error: 'New date is required' }, { status: 400 });
        }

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

        if (appointment.status === 'CANCELLED' || appointment.status === 'COMPLETED') {
            return NextResponse.json(
                { error: 'Cannot reschedule cancelled or completed appointments' },
                { status: 400 }
            );
        }

        // Free up old time slot if exists
        if (appointment.timeSlotId) {
            await prisma.availableTimeSlot.update({
                where: { id: appointment.timeSlotId },
                data: { isAvailable: true, appointmentId: null },
            });
        }

        // Reserve new time slot if provided
        if (timeSlotId) {
            await prisma.availableTimeSlot.update({
                where: { id: timeSlotId },
                data: { isAvailable: false, appointmentId: id },
            });
        }

        // Update appointment
        const newDate = new Date(date);
        const updatedAppointment = await prisma.appointment.update({
            where: { id },
            data: {
                date: newDate,
                timeSlotId: timeSlotId || null,
                status: 'PENDING', // Reset to pending for admin confirmation
                confirmationSent: false,
                reminder24hSent: false,
                reminder1hSent: false,
            },
        });

        // Log history
        await logCaseHistory(
            appointment.caseId,
            'APPOINTMENT_RESCHEDULED',
            `Appointment rescheduled to ${newDate.toLocaleString()}${reason ? `. Reason: ${reason}` : ''}`,
            session.user.id
        );

        return NextResponse.json({ appointment: updatedAppointment });
    } catch (error) {
        console.error('Error rescheduling appointment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

