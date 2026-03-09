import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/patient/appointments/[id]/calendar
 * Returns an .ics file for the appointment (works without Google OAuth)
 */
export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const appointment = await prisma.appointment.findUnique({
            where: { id },
            include: {
                case: {
                    select: { patientId: true, treatmentType: true },
                },
                doctor: {
                    select: { name: true },
                },
            },
        });

        if (!appointment) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        if (appointment.case?.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const startDate = new Date(appointment.scheduledAt);
        const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour default

        const formatICSDate = (date: Date): string => {
            return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        };

        const uid = `${id}@astraveda.com`;
        const now = formatICSDate(new Date());
        const start = formatICSDate(startDate);
        const end = formatICSDate(endDate);

        const doctorName = appointment.doctor?.name || 'Doctor';
        const treatmentType = appointment.case?.treatmentType || 'Medical Consultation';
        const location = appointment.type === 'VIDEO' ? 'Online (Video Call)' : 'Hospital';
        const videoLink = appointment.videoLink ? `\nJoin: ${appointment.videoLink}` : '';

        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//AstraVeda Global Care//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:REQUEST',
            'BEGIN:VEVENT',
            `UID:${uid}`,
            `DTSTAMP:${now}`,
            `DTSTART:${start}`,
            `DTEND:${end}`,
            `SUMMARY:Appointment with ${doctorName} — ${treatmentType}`,
            `DESCRIPTION:${treatmentType} consultation with ${doctorName}.${videoLink}`,
            `LOCATION:${location}`,
            'STATUS:CONFIRMED',
            'END:VEVENT',
            'END:VCALENDAR',
        ].join('\r\n');

        return new NextResponse(icsContent, {
            headers: {
                'Content-Type': 'text/calendar; charset=utf-8',
                'Content-Disposition': `attachment; filename="appointment-${id.slice(0, 8)}.ics"`,
                'Cache-Control': 'no-cache',
            },
        });
    } catch (error) {
        console.error('Error generating ICS file:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
