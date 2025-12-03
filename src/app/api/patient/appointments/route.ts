import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const filter = searchParams.get('filter') || 'upcoming'; // upcoming, past, all
        const now = new Date();

        const where: any = {
            case: {
                OR: [
                    { patientId: session.user?.id },
                    { assignedToId: session.user?.id }
                ]
            }
        };

        if (filter === 'upcoming') {
            where.date = { gte: now };
            where.status = { not: 'CANCELLED' };
        } else if (filter === 'past') {
            where.date = { lt: now };
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                case: {
                    select: {
                        patient: { select: { name: true } },
                        assignedTo: { select: { name: true } }
                    }
                },
                parentAppointment: {
                    select: {
                        id: true,
                        title: true,
                        date: true,
                    }
                },
                followUpAppointments: {
                    select: {
                        id: true,
                        title: true,
                        date: true,
                        status: true,
                    }
                }
            },
            orderBy: { date: filter === 'past' ? 'desc' : 'asc' }
        });

        return NextResponse.json({ appointments });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { caseId, title, date, type, description, meetingLink, timeSlotId } = body;

        if (!caseId || !title || (!date && !timeSlotId)) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        let appointmentDate: Date | null = null;
        let slotToBook: any = null;

        if (timeSlotId) {
            slotToBook = await prisma.availableTimeSlot.findUnique({
                where: { id: timeSlotId },
            });

            if (!slotToBook || !slotToBook.isAvailable) {
                return NextResponse.json({ error: 'Selected time slot is no longer available' }, { status: 400 });
            }

            appointmentDate = new Date(slotToBook.date);
            const [hours, minutes] = slotToBook.startTime.split(':').map((value: string) => parseInt(value, 10));
            appointmentDate.setHours(hours, minutes, 0, 0);
        } else if (date) {
            appointmentDate = new Date(date);
        }

        if (!appointmentDate) {
            return NextResponse.json({ error: 'Unable to determine appointment time' }, { status: 400 });
        }

        // Auto-generate video call link for consultation/follow-up types if not provided
        let finalMeetingLink = meetingLink;
        let finalVideoCallProvider = meetingLink
            ? meetingLink.includes('meet.jit.si')
                ? 'JITSI'
                : meetingLink.includes('zoom.us')
                ? 'ZOOM'
                : meetingLink.includes('meet.google.com')
                ? 'GOOGLE_MEET'
                : null
            : null;

        // Auto-generate if type requires video call and no link provided
        if (!finalMeetingLink && (type === 'CONSULTATION' || type === 'FOLLOW_UP')) {
            const { generateVideoCallLink } = await import('@/lib/videoCall');
            finalMeetingLink = generateVideoCallLink({
                provider: 'GOOGLE_MEET', // Default to Google Meet
                title: title,
                description: description || '',
            });
            finalVideoCallProvider = 'GOOGLE_MEET';
        }

        const appointment = await prisma.appointment.create({
            data: {
                caseId,
                title,
                date: appointmentDate,
                type,
                description,
                status: 'PENDING',
                attendees: JSON.stringify([session.user?.name]),
                meetingLink: finalMeetingLink,
                videoCallProvider: finalVideoCallProvider,
                timeSlotId: slotToBook ? slotToBook.id : undefined,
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

        if (slotToBook) {
            await prisma.availableTimeSlot.update({
                where: { id: slotToBook.id },
                data: { isAvailable: false },
            });
        }

        await logCaseHistory(
            caseId,
            'APPOINTMENT_REQUESTED',
            `Appointment requested: ${title} on ${appointmentDate.toISOString()}`,
            session.user?.email || 'SYSTEM'
        );

        // Create notification for appointment creation
        if (appointment.case.patient.user?.id) {
            try {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: appointment.case.patient.user.id,
                    type: 'APPOINTMENT',
                    title: `Appointment Requested: ${title}`,
                    message: `Your appointment request has been received and is pending confirmation.`,
                    link: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments`,
                    metadata: {
                        appointmentId: appointment.id,
                        caseId: caseId,
                    },
                });
            } catch (notifError) {
                console.error('Error creating appointment notification:', notifError);
            }
        }

        // Send confirmation email if appointment is auto-confirmed
        // Otherwise, admin will confirm and trigger email
        if (finalMeetingLink) {
            try {
                const { sendEmail } = await import('@/lib/email');
                const patient = appointment.case.patient.user;
                
                if (patient?.email) {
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

                    await sendEmail(
                        patient.email,
                        `Appointment Requested - ${title}`,
                        `
                            <h2>Appointment Request Received</h2>
                            <p>Dear ${patient.name || 'Patient'},</p>
                            <p>Your appointment request has been received and is pending confirmation.</p>
                            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                                <h3 style="margin-top: 0;">Appointment Details</h3>
                                <p><strong>Title:</strong> ${title}</p>
                                <p><strong>Date:</strong> ${formattedDate}</p>
                                <p><strong>Time:</strong> ${formattedTime}</p>
                                ${finalMeetingLink ? `<p><strong>Meeting Link:</strong> <a href="${finalMeetingLink}">${finalMeetingLink}</a></p>` : ''}
                            </div>
                            <p>You will receive a confirmation email once the appointment is approved.</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments">View Appointments</a></p>
                            <p>— AstraVeda Global Care Care Team</p>
                        `
                    );
                }
            } catch (emailError) {
                console.error('Error sending appointment request email:', emailError);
                // Don't fail appointment creation if email fails
            }
        }

        return NextResponse.json(appointment);
    } catch (error) {
        console.error('Error creating appointment:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
