import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET archived/past appointments
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');
        const status = searchParams.get('status'); // COMPLETED, CANCELLED, or null for all past

        const now = new Date();
        const where: any = {
            case: {
                OR: [
                    { patientId: session.user.id },
                    { assignedToId: session.user.id },
                ],
            },
            date: { lt: now }, // Past appointments only
        };

        if (status) {
            where.status = status;
        } else {
            // Include both completed and cancelled for archive
            where.status = { in: ['COMPLETED', 'CANCELLED'] };
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                        assignedTo: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                parentAppointment: {
                    select: {
                        id: true,
                        title: true,
                        date: true,
                    },
                },
            },
            orderBy: { date: 'desc' },
            take: limit,
            skip: offset,
        });

        const total = await prisma.appointment.count({ where });

        // Group by year/month for better organization
        const groupedAppointments = appointments.reduce((acc, apt) => {
            const date = new Date(apt.date);
            const year = date.getFullYear();
            const month = date.toLocaleString('en-US', { month: 'long' });
            const key = `${year}-${month}`;

            if (!acc[key]) {
                acc[key] = {
                    period: `${month} ${year}`,
                    appointments: [],
                };
            }

            acc[key].appointments.push(apt);
            return acc;
        }, {} as Record<string, { period: string; appointments: typeof appointments }>);

        return NextResponse.json({
            appointments,
            grouped: Object.values(groupedAppointments),
            pagination: {
                total,
                limit,
                offset,
                hasMore: offset + limit < total,
            },
        });
    } catch (error) {
        console.error('Error fetching archived appointments:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

