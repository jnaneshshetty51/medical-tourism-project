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

        const appointment = await prisma.appointment.create({
            data: {
                caseId,
                title,
                date: appointmentDate,
                type,
                description,
                status: 'PENDING',
                attendees: JSON.stringify([session.user?.name]),
                meetingLink,
                videoCallProvider: meetingLink
                    ? meetingLink.includes('meet.jit.si')
                        ? 'JITSI'
                        : meetingLink.includes('zoom.us')
                        ? 'ZOOM'
                        : meetingLink.includes('meet.google.com')
                        ? 'GOOGLE_MEET'
                        : null
                    : null,
                timeSlotId: slotToBook ? slotToBook.id : undefined,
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

        return NextResponse.json(appointment);
    } catch (error) {
        console.error('Error creating appointment:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
