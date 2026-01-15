import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from './email';
import { sendSMS } from './sms';

/**
 * Send appointment confirmation email and SMS
 */
export async function sendAppointmentConfirmation(appointmentId: string) {
    try {
        const appointment = await prisma.appointment.findUnique({
            where: { id: appointmentId },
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
                        assignedTo: true,
                    },
                },
            },
        });

        if (!appointment || appointment.confirmationSent) {
            return;
        }

        const patient = appointment.case.patient;
        const dateTime = new Date(appointment.date);
        const endTime = new Date(dateTime.getTime() + appointment.duration * 60000);

        // Send email
        if (patient.email) {
            await sendEmail(
                patient.email,
                `Appointment Confirmed: ${appointment.title}`,
                `
                    <h2>Appointment Confirmed</h2>
                    <p>Dear ${patient.name},</p>
                    <p>Your appointment has been confirmed:</p>
                    <ul>
                        <li><strong>Title:</strong> ${appointment.title}</li>
                        <li><strong>Date:</strong> ${dateTime.toLocaleDateString()}</li>
                        <li><strong>Time:</strong> ${dateTime.toLocaleTimeString()}</li>
                        <li><strong>Duration:</strong> ${appointment.duration} minutes</li>
                        ${appointment.meetingLink ? `<li><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></li>` : ''}
                    </ul>
                    ${appointment.description ? `<p><strong>Description:</strong> ${appointment.description}</p>` : ''}
                    <p>We look forward to seeing you!</p>
                `
            );
        }

        // Send SMS
        if (patient.phone) {
            await sendSMS(
                patient.phone,
                `Appointment confirmed: ${appointment.title} on ${dateTime.toLocaleDateString()} at ${dateTime.toLocaleTimeString()}. ${appointment.meetingLink ? `Join: ${appointment.meetingLink}` : ''}`
            );
        }

        // Mark as sent
        await prisma.appointment.update({
            where: { id: appointmentId },
            data: { confirmationSent: true },
        });
    } catch (error) {
        console.error('Error sending appointment confirmation:', error);
        throw error;
    }
}

/**
 * Send appointment reminder (24h or 1h before)
 */
export async function sendAppointmentReminder(appointmentId: string, reminderType: '24h' | '1h') {
    try {
        const appointment = await prisma.appointment.findUnique({
            where: { id: appointmentId },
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
                    },
                },
            },
        });

        if (!appointment) return;

        // Check if already sent
        if (reminderType === '24h' && appointment.reminder24hSent) return;
        if (reminderType === '1h' && appointment.reminder1hSent) return;

        const patient = appointment.case.patient;
        const dateTime = new Date(appointment.date);
        const timeUntil = reminderType === '24h' ? '24 hours' : '1 hour';

        // Send email
        if (patient.email) {
            await sendEmail(
                patient.email,
                `Appointment Reminder: ${appointment.title} in ${timeUntil}`,
                `
                    <h2>Appointment Reminder</h2>
                    <p>Dear ${patient.name},</p>
                    <p>This is a reminder that you have an appointment in ${timeUntil}:</p>
                    <ul>
                        <li><strong>Title:</strong> ${appointment.title}</li>
                        <li><strong>Date:</strong> ${dateTime.toLocaleDateString()}</li>
                        <li><strong>Time:</strong> ${dateTime.toLocaleTimeString()}</li>
                        ${appointment.meetingLink ? `<li><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></li>` : ''}
                    </ul>
                    <p>We look forward to seeing you!</p>
                `
            );
        }

        // Send SMS
        if (patient.phone) {
            await sendSMS(
                patient.phone,
                `Reminder: ${appointment.title} in ${timeUntil} (${dateTime.toLocaleDateString()} at ${dateTime.toLocaleTimeString()}). ${appointment.meetingLink ? `Join: ${appointment.meetingLink}` : ''}`
            );
        }

        // Mark as sent
        await prisma.appointment.update({
            where: { id: appointmentId },
            data: {
                reminder24hSent: reminderType === '24h' ? true : appointment.reminder24hSent,
                reminder1hSent: reminderType === '1h' ? true : appointment.reminder1hSent,
            },
        });
    } catch (error) {
        console.error(`Error sending ${reminderType} reminder:`, error);
        throw error;
    }
}

/**
 * Process appointment reminders (to be called by a cron job)
 * This should run every hour to check for appointments needing reminders
 */
export async function processAppointmentReminders() {
    try {
        const now = new Date();
        const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);

        // Find appointments needing 24h reminder
        const appointments24h = await prisma.appointment.findMany({
            where: {
                status: { in: ['PENDING', 'CONFIRMED'] },
                date: {
                    gte: new Date(in24Hours.getTime() - 60 * 60 * 1000), // Within 1 hour of 24h mark
                    lte: in24Hours,
                },
                reminder24hSent: false,
            },
        });

        // Find appointments needing 1h reminder
        const appointments1h = await prisma.appointment.findMany({
            where: {
                status: { in: ['PENDING', 'CONFIRMED'] },
                date: {
                    gte: new Date(in1Hour.getTime() - 15 * 60 * 1000), // Within 15 min of 1h mark
                    lte: in1Hour,
                },
                reminder1hSent: false,
            },
        });

        // Send reminders
        for (const apt of appointments24h) {
            await sendAppointmentReminder(apt.id, '24h');
        }

        for (const apt of appointments1h) {
            await sendAppointmentReminder(apt.id, '1h');
        }

        console.log(`Processed ${appointments24h.length} 24h reminders and ${appointments1h.length} 1h reminders`);
    } catch (error) {
        console.error('Error processing appointment reminders:', error);
        throw error;
    }
}

