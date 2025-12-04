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

        // Send reschedule notifications
        try {
            const { sendEmail } = await import('@/lib/email');
            const appointmentWithDetails = await prisma.appointment.findUnique({
                where: { id },
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: {
                                        select: {
                                            id: true,
                                            name: true,
                                            email: true,
                                            phone: true,
                                        },
                                    },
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

            if (appointmentWithDetails) {
                const patient = appointmentWithDetails.case.patient.user;
                const staff = appointmentWithDetails.case.assignedTo;

                const formattedDate = newDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                });
                const formattedTime = newDate.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                });

                // Email to patient
                if (patient?.email) {
                    await sendEmail(
                        patient.email,
                        `Appointment Rescheduled - ${appointmentWithDetails.title}`,
                        `
                            <h2>Appointment Rescheduled</h2>
                            <p>Dear ${patient.name || 'Patient'},</p>
                            <p>Your appointment has been rescheduled.</p>
                            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                                <h3 style="margin-top: 0; color: #92400e;">New Appointment Details</h3>
                                <p><strong>Title:</strong> ${appointmentWithDetails.title}</p>
                                <p><strong>New Date:</strong> ${formattedDate}</p>
                                <p><strong>New Time:</strong> ${formattedTime}</p>
                                ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
                            </div>
                            <p>The appointment status has been reset to pending and will need to be confirmed.</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments">View Appointments</a></p>
                            <p>— AstraVeda Global Care Care Team</p>
                        `
                    );
                }

                // SMS to patient
                if (patient?.phone) {
                    try {
                        const { sendSMS } = await import('@/lib/sms');
                        const smsMessage = `Appointment Rescheduled: ${appointmentWithDetails.title} to ${formattedDate} at ${formattedTime}. ${reason ? `Reason: ${reason}` : ''}`;
                        await sendSMS(patient.phone, smsMessage);
                    } catch (smsError) {
                        console.error('Error sending SMS:', smsError);
                    }
                }

                // Email to staff
                if (staff?.email) {
                    await sendEmail(
                        staff.email,
                        `Appointment Rescheduled - ${appointmentWithDetails.title}`,
                        `
                            <h2>Appointment Rescheduled</h2>
                            <p>The following appointment has been rescheduled by the patient:</p>
                            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                                <p><strong>Patient:</strong> ${patient?.name || 'N/A'}</p>
                                <p><strong>Title:</strong> ${appointmentWithDetails.title}</p>
                                <p><strong>New Date:</strong> ${formattedDate}</p>
                                <p><strong>New Time:</strong> ${formattedTime}</p>
                                ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
                            </div>
                            <p>The appointment status has been reset to pending and needs to be confirmed.</p>
                        `
                    );
                }

                // Create notification
                if (patient?.id) {
                    try {
                        const { createNotification } = await import('@/lib/notificationService');
                        await createNotification({
                            userId: patient.id,
                            type: 'APPOINTMENT',
                            title: `Appointment Rescheduled: ${appointmentWithDetails.title}`,
                            message: `Your appointment has been rescheduled to ${formattedDate} at ${formattedTime}.`,
                            link: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments`,
                            metadata: {
                                appointmentId: updatedAppointment.id,
                                caseId: appointment.caseId,
                            },
                        });
                    } catch (notifError) {
                        console.error('Error creating notification:', notifError);
                    }
                }
            }
        } catch (notifError) {
            console.error('Error sending reschedule notifications:', notifError);
            // Don't fail reschedule if notifications fail
        }

        return NextResponse.json({ appointment: updatedAppointment });
    } catch (error) {
        console.error('Error rescheduling appointment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

