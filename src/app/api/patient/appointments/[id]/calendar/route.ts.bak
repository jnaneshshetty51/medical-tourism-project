import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { searchParams } = new URL(request.url);
        const format = searchParams.get('format') || 'google'; // google or ical

        // Get appointment and verify ownership
        const appointment = await prisma.appointment.findUnique({
            where: { id },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: true,
                            },
                        },
                        assignedTo: true,
                    },
                },
            },
        });

        if (!appointment) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        if (appointment.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const startDate = new Date(appointment.date);
        const endDate = new Date(startDate.getTime() + appointment.duration * 60000);

        if (format === 'ical') {
            // Generate iCal format
            const ical = generateICal(appointment, startDate, endDate);
            return new NextResponse(ical, {
                headers: {
                    'Content-Type': 'text/calendar; charset=utf-8',
                    'Content-Disposition': `attachment; filename="appointment-${id}.ics"`,
                },
            });
        } else {
            // Generate Google Calendar URL
            const googleUrl = generateGoogleCalendarUrl(appointment, startDate, endDate);
            return NextResponse.json({ url: googleUrl });
        }
    } catch (error) {
        console.error('Error generating calendar link:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

function generateGoogleCalendarUrl(appointment: any, startDate: Date, endDate: Date): string {
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: appointment.title,
        dates: `${formatDateForGoogle(startDate)}/${formatDateForGoogle(endDate)}`,
        details: appointment.description || '',
        location: appointment.meetingLink || '',
    });

    if (appointment.case.assignedTo?.email) {
        params.append('add', appointment.case.assignedTo.email);
    }

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function formatDateForGoogle(date: Date): string {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function generateICal(appointment: any, startDate: Date, endDate: Date): string {
    const formatDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//AstraVeda Global Care//Medical Tourism//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:appointment-${appointment.id}@astraveda.io`,
        `DTSTAMP:${formatDate(new Date())}`,
        `DTSTART:${formatDate(startDate)}`,
        `DTEND:${formatDate(endDate)}`,
        `SUMMARY:${escapeICalText(appointment.title)}`,
        appointment.description ? `DESCRIPTION:${escapeICalText(appointment.description)}` : '',
        appointment.meetingLink ? `LOCATION:${escapeICalText(appointment.meetingLink)}` : '',
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR',
    ].filter(Boolean).join('\r\n');
}

function escapeICalText(text: string): string {
    return text
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\n/g, '\\n');
}

