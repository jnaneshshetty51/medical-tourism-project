import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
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
        const { date, title, description, type, timeSlotId } = await request.json();

        if (!date || !title) {
            return NextResponse.json(
                { error: 'Date and title are required' },
                { status: 400 }
            );
        }

        // Get parent appointment and verify ownership
        const parentAppointment = await prisma.appointment.findUnique({
            where: { id },
            include: {
                case: true,
            },
        });

        if (!parentAppointment) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        if (parentAppointment.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Reserve time slot if provided
        if (timeSlotId) {
            await prisma.availableTimeSlot.update({
                where: { id: timeSlotId },
                data: { isAvailable: false },
            });
        }

        // Create follow-up appointment
        const followUpAppointment = await prisma.appointment.create({
            data: {
                caseId: parentAppointment.caseId,
                title: title || `Follow-up: ${parentAppointment.title}`,
                description: description || `Follow-up appointment for ${parentAppointment.title}`,
                date: new Date(date),
                type: type || 'FOLLOW_UP',
                status: 'PENDING',
                parentAppointmentId: id,
                timeSlotId: timeSlotId || null,
                attendees: parentAppointment.attendees,
            },
        });

        // Log history
        await logCaseHistory(
            parentAppointment.caseId,
            'FOLLOW_UP_APPOINTMENT_SCHEDULED',
            `Follow-up appointment scheduled: ${followUpAppointment.title} on ${new Date(date).toLocaleString()}`,
            session.user.id
        );

        return NextResponse.json({ appointment: followUpAppointment }, { status: 201 });
    } catch (error) {
        console.error('Error scheduling follow-up:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

