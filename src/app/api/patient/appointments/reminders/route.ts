import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { subHours, addHours, isAfter, isBefore, differenceInMinutes } from 'date-fns';

// This endpoint should be called by a cron job to send appointment reminders
// Schedule to run every hour to check for appointments needing reminders
export async function POST(req: Request) {
    try {
        // For cron jobs, you might want to use an API key instead of session
        // For now, we'll require admin authentication
        const session = await getServerSession(authOptions);
        
        // Allow unauthenticated access if API key is provided (for cron jobs)
        const apiKey = req.headers.get('x-api-key');
        if (!session && apiKey !== process.env.CRON_API_KEY) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const now = new Date();
        const reminders24h = [];
        const reminders1h = [];

        // Find appointments needing 24-hour reminders
        const appointments24h = await prisma.appointment.findMany({
            where: {
                status: { in: ['CONFIRMED', 'PENDING'] },
                reminder24hSent: false,
                date: {
                    gte: subHours(now, 25), // 23-25 hours from now
                    lte: subHours(now, 23), // 23 hours from now
                },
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
                    },
                },
            },
        });

        // Send 24-hour reminders
        for (const appointment of appointments24h) {
            const patient = appointment.case.patient.user;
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

            if (patient?.email) {
                try {
                    await sendEmail(
                        patient.email,
                        `Appointment Reminder - ${appointment.title} (24 hours)`,
                        `
                            <h2>Appointment Reminder</h2>
                            <p>Dear ${patient.name || 'Patient'},</p>
                            <p>This is a reminder that you have an appointment scheduled for tomorrow.</p>
                            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                                <h3 style="margin-top: 0; color: #92400e;">Appointment Details</h3>
                                <p><strong>Title:</strong> ${appointment.title}</p>
                                <p><strong>Date:</strong> ${formattedDate}</p>
                                <p><strong>Time:</strong> ${formattedTime}</p>
                                <p><strong>Duration:</strong> ${appointment.duration} minutes</p>
                                ${appointment.meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>` : ''}
                            </div>
                            ${appointment.meetingLink ? `<p><a href="${appointment.meetingLink}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px;">Join Video Call</a></p>` : ''}
                            <p>Please make sure you're available at the scheduled time.</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments">View Appointment Details</a></p>
                            <p>— AstraVeda Global Care Care Team</p>
                        `
                    );

                    await prisma.appointment.update({
                        where: { id: appointment.id },
                        data: { reminder24hSent: true },
                    });

                    reminders24h.push(appointment.id);
                } catch (error) {
                    console.error(`Error sending 24h reminder for appointment ${appointment.id}:`, error);
                }
            }

            // Send SMS reminder
            if (patient?.phone) {
                try {
                    const { sendSMS } = await import('@/lib/sms');
                    const smsMessage = `Reminder: ${appointment.title} tomorrow at ${formattedTime}. ${appointment.meetingLink ? `Join: ${appointment.meetingLink}` : ''}`;
                    await sendSMS(patient.phone, smsMessage);
                } catch (error) {
                    console.error(`Error sending SMS reminder:`, error);
                }
            }
        }

        // Find appointments needing 1-hour reminders (within 55-65 minutes from now)
        const appointments1hRaw = await prisma.appointment.findMany({
            where: {
                status: { in: ['CONFIRMED', 'PENDING'] },
                reminder1hSent: false,
                date: {
                    gte: addHours(now, 0.9), // 54 minutes from now (0.9 hours)
                    lte: addHours(now, 1.1), // 66 minutes from now (1.1 hours)
                },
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
                    },
                },
            },
        });

        // Filter to appointments within 55-65 minutes
        const appointments1h = appointments1hRaw.filter(apt => {
            const minutesUntil = differenceInMinutes(new Date(apt.date), now);
            return minutesUntil >= 55 && minutesUntil <= 65;
        });

        // Send 1-hour reminders
        for (const appointment of appointments1h) {
            const patient = appointment.case.patient.user;
            const appointmentDate = new Date(appointment.date);
            const formattedTime = appointmentDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
            });

            if (patient?.email) {
                try {
                    await sendEmail(
                        patient.email,
                        `Appointment Starting Soon - ${appointment.title} (1 hour)`,
                        `
                            <h2>Appointment Starting Soon</h2>
                            <p>Dear ${patient.name || 'Patient'},</p>
                            <p>Your appointment is scheduled to start in 1 hour.</p>
                            <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                                <h3 style="margin-top: 0; color: #991b1b;">Appointment Details</h3>
                                <p><strong>Title:</strong> ${appointment.title}</p>
                                <p><strong>Time:</strong> ${formattedTime}</p>
                                ${appointment.meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>` : ''}
                            </div>
                            ${appointment.meetingLink ? `<p><a href="${appointment.meetingLink}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Join Video Call Now</a></p>` : ''}
                            <p>Please ensure you're ready to join the appointment.</p>
                            <p>— AstraVeda Global Care Care Team</p>
                        `
                    );

                    await prisma.appointment.update({
                        where: { id: appointment.id },
                        data: { reminder1hSent: true },
                    });

                    reminders1h.push(appointment.id);
                } catch (error) {
                    console.error(`Error sending 1h reminder for appointment ${appointment.id}:`, error);
                }
            }

            // Send SMS reminder
            if (patient?.phone) {
                try {
                    const { sendSMS } = await import('@/lib/sms');
                    const smsMessage = `Reminder: ${appointment.title} starts in 1 hour at ${formattedTime}. ${appointment.meetingLink ? `Join: ${appointment.meetingLink}` : ''}`;
                    await sendSMS(patient.phone, smsMessage);
                } catch (error) {
                    console.error(`Error sending SMS reminder:`, error);
                }
            }
        }

        return NextResponse.json({
            success: true,
            reminders24hSent: reminders24h.length,
            reminders1hSent: reminders1h.length,
            totalReminders: reminders24h.length + reminders1h.length,
        });
    } catch (error) {
        console.error('Error processing appointment reminders:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

