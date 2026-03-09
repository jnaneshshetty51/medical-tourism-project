import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory } from '@/lib/notifications';
import { sendEmail } from '@/lib/email';
import { appointmentCancellationEmail } from '@/lib/email-templates';
import { sendCaseUpdateSMS } from '@/lib/sms-templates';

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
                data: { isAvailable: true },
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
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                phone: true,
                            },
                        },
                        assignedTo: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        // Log history
        await logCaseHistory(
            appointment.caseId,
            'APPOINTMENT_CANCELLED',
            `Appointment cancelled${reason ? `. Reason: ${reason}` : ''}`,
            session.user.id
        );

        // Send cancellation notifications
        try {
            const patient = cancelledAppointment.case.patient;
            const staff = cancelledAppointment.case.assignedTo;

            const appointmentDate = new Date(cancelledAppointment.date);
            const formattedDate = appointmentDate.toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            });
            const formattedTime = appointmentDate.toLocaleTimeString('en-US', {
                hour: '2-digit', minute: '2-digit',
            });
            const dashboardUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments`;

            // Email to patient via template
            if (patient?.email) {
                const tpl = appointmentCancellationEmail({
                    patientName: patient.name || 'Patient',
                    appointmentTitle: cancelledAppointment.title,
                    appointmentDate: formattedDate,
                    appointmentTime: formattedTime,
                    reason: reason || undefined,
                    dashboardUrl,
                });
                await sendEmail(patient.email, tpl.subject, tpl.html);
            }

            // Brief staff notification
            if (staff?.email) {
                await sendEmail(
                    staff.email,
                    `Appointment Cancelled — ${cancelledAppointment.title}`,
                    `<p>Patient <strong>${patient?.name || 'N/A'}</strong> cancelled their appointment <strong>${cancelledAppointment.title}</strong> on ${formattedDate} at ${formattedTime}.${reason ? ` Reason: ${reason}` : ''}</p>`
                );
            }

            // SMS to patient via typed template
            if (patient?.phone) {
                try {
                    await sendCaseUpdateSMS({
                        to: patient.phone,
                        patientName: patient.name || 'Patient',
                        caseId: appointment.caseId,
                        newStatus: 'APPOINTMENT_CANCELLED',
                        dashboardUrl,
                    });
                } catch (smsError) {
                    console.error('Error sending SMS:', smsError);
                }
            }
        } catch (emailError) {
            console.error('Error sending cancellation notifications:', emailError);
        }

        // Create notification for appointment cancellation
        if (cancelledAppointment.case.patient?.id) {
            try {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: cancelledAppointment.case.patient.id,
                    type: 'APPOINTMENT',
                    title: `Appointment Cancelled: ${appointment.title}`,
                    message: `Your appointment has been cancelled${reason ? `. Reason: ${reason}` : ''}.`,
                    link: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments`,
                    metadata: {
                        appointmentId: cancelledAppointment.id,
                        caseId: appointment.caseId,
                        reason,
                    },
                });
            } catch (notifError) {
                console.error('Error creating cancellation notification:', notifError);
            }
        }

        return NextResponse.json({ appointment: cancelledAppointment });
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

