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

        // Log history
        await logCaseHistory(
            appointment.caseId,
            'APPOINTMENT_CANCELLED',
            `Appointment cancelled${reason ? `. Reason: ${reason}` : ''}`,
            session.user.id
        );

        // Send cancellation notifications
        try {
            const { sendEmail } = await import('@/lib/email');
            const patient = cancelledAppointment.case.patient.user;
            const staff = cancelledAppointment.case.assignedTo;

            const appointmentDate = new Date(cancelledAppointment.date);
            const formattedDate = appointmentDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            });
            const formattedTime = appointmentDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
            });

            // Email to patient
            if (patient?.email) {
                await sendEmail(
                    patient.email,
                    `Appointment Cancelled - ${cancelledAppointment.title}`,
                    `
                        <h2>Appointment Cancelled</h2>
                        <p>Dear ${patient.name || 'Patient'},</p>
                        <p>Your appointment has been cancelled.</p>
                        <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                            <h3 style="margin-top: 0; color: #991b1b;">Cancelled Appointment</h3>
                            <p><strong>Title:</strong> ${cancelledAppointment.title}</p>
                            <p><strong>Date:</strong> ${formattedDate}</p>
                            <p><strong>Time:</strong> ${formattedTime}</p>
                            ${reason ? `<p><strong>Cancellation Reason:</strong> ${reason}</p>` : ''}
                        </div>
                        <p>You can schedule a new appointment at your convenience.</p>
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments">View Appointments</a></p>
                        <p>If you have any questions, please contact our support team.</p>
                        <p>— AstraVeda Global Care Care Team</p>
                    `
                );
            }

            // Email to staff
            if (staff?.email) {
                await sendEmail(
                    staff.email,
                    `Appointment Cancelled - ${cancelledAppointment.title}`,
                    `
                        <h2>Appointment Cancelled</h2>
                        <p>The following appointment has been cancelled:</p>
                        <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <p><strong>Patient:</strong> ${patient?.name || 'N/A'}</p>
                            <p><strong>Title:</strong> ${cancelledAppointment.title}</p>
                            <p><strong>Date:</strong> ${formattedDate}</p>
                            <p><strong>Time:</strong> ${formattedTime}</p>
                            ${reason ? `<p><strong>Cancellation Reason:</strong> ${reason}</p>` : ''}
                            <p><strong>Cancelled By:</strong> Patient</p>
                        </div>
                    `
                );
            }

            // Send SMS notification
            if (patient?.phone) {
                try {
                    const { sendSMS } = await import('@/lib/sms');
                    const smsMessage = `Appointment Cancelled: ${cancelledAppointment.title} on ${formattedDate} at ${formattedTime}. ${reason ? `Reason: ${reason}` : ''}`;
                    await sendSMS(patient.phone, smsMessage);
                } catch (smsError) {
                    console.error('Error sending SMS:', smsError);
                    // Don't fail cancellation if SMS fails
                }
            }
        } catch (emailError) {
            console.error('Error sending cancellation notifications:', emailError);
            // Don't fail cancellation if email fails
        }

        // Create notification for appointment cancellation
        if (patient?.id) {
            try {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: patient.id,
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

