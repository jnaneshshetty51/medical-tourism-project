import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

// This endpoint can be called by admin to confirm appointments
// Or can be called automatically when appointment is created
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { appointmentId, sendConfirmation = true } = body;

        if (!appointmentId) {
            return NextResponse.json({ error: 'Appointment ID required' }, { status: 400 });
        }

        const appointment = await prisma.appointment.findUnique({
            where: { id: appointmentId },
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
                                phone: true,
                            },
                        },
                    },
                },
            },
        });

        if (!appointment) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        // Update appointment status
        const updatedAppointment = await prisma.appointment.update({
            where: { id: appointmentId },
            data: {
                status: 'CONFIRMED',
                confirmationSent: sendConfirmation,
            },
        });

        // Send confirmation email/SMS if requested
        if (sendConfirmation) {
            const patient = appointment.case.patient.user;
            const staff = appointment.case.assignedTo;

            // Format date and time
            const appointmentDate = new Date(appointment.date);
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

            // Send email to patient
            if (patient?.email) {
                try {
                    await sendEmail(
                        patient.email,
                        `Appointment Confirmed - ${appointment.title}`,
                        `
                            <h2>Appointment Confirmed</h2>
                            <p>Dear ${patient.name || 'Patient'},</p>
                            <p>Your appointment has been confirmed.</p>
                            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                                <h3 style="margin-top: 0;">Appointment Details</h3>
                                <p><strong>Title:</strong> ${appointment.title}</p>
                                <p><strong>Date:</strong> ${formattedDate}</p>
                                <p><strong>Time:</strong> ${formattedTime}</p>
                                <p><strong>Duration:</strong> ${appointment.duration} minutes</p>
                                <p><strong>Type:</strong> ${appointment.type}</p>
                                ${appointment.description ? `<p><strong>Description:</strong> ${appointment.description}</p>` : ''}
                                ${appointment.meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>` : ''}
                            </div>
                            ${appointment.meetingLink ? `<p><a href="${appointment.meetingLink}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0;">Join Video Call</a></p>` : ''}
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments">View All Appointments</a></p>
                            <p>We look forward to seeing you!</p>
                            <p>— AstraVeda Global Care Care Team</p>
                        `
                    );
                } catch (emailError) {
                    console.error('Error sending confirmation email:', emailError);
                }
            }

            // Send SMS if phone number available
            if (patient?.phone) {
                try {
                    const { sendSMS } = await import('@/lib/sms');
                    const smsMessage = `Appointment Confirmed: ${appointment.title} on ${formattedDate} at ${formattedTime}. ${appointment.meetingLink ? `Join: ${appointment.meetingLink}` : ''}`;
                    await sendSMS(patient.phone, smsMessage);
                } catch (smsError) {
                    console.error('Error sending SMS:', smsError);
                    // Don't fail confirmation if SMS fails
                }
            }

            // Notify staff member
            if (staff?.email) {
                try {
                    await sendEmail(
                        staff.email,
                        `Appointment Confirmed - ${appointment.title}`,
                        `
                            <h2>Appointment Confirmed</h2>
                            <p>The following appointment has been confirmed:</p>
                            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                                <p><strong>Patient:</strong> ${patient?.name || 'N/A'}</p>
                                <p><strong>Title:</strong> ${appointment.title}</p>
                                <p><strong>Date:</strong> ${formattedDate}</p>
                                <p><strong>Time:</strong> ${formattedTime}</p>
                                ${appointment.meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>` : ''}
                            </div>
                        `
                    );
                } catch (emailError) {
                    console.error('Error sending staff notification:', emailError);
                }
            }
        }

        // Create notification for appointment confirmation
        if (patient?.id) {
            try {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: patient.id,
                    type: 'APPOINTMENT',
                    title: `Appointment Confirmed: ${appointment.title}`,
                    message: `Your appointment on ${formattedDate} at ${formattedTime} has been confirmed.`,
                    link: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments`,
                    metadata: {
                        appointmentId: updatedAppointment.id,
                        caseId: appointment.caseId,
                    },
                });
            } catch (notifError) {
                console.error('Error creating appointment confirmation notification:', notifError);
            }
        }

        return NextResponse.json({
            success: true,
            appointment: updatedAppointment,
            confirmationSent: sendConfirmation,
        });
    } catch (error) {
        console.error('Error confirming appointment:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

