import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isPatientRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/patient/dashboard
 * Get patient dashboard data with stats, cases, and appointments
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/patient', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a patient
        if (!isPatientRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Patient access required' },
                { status: 403 }
            );
        }

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch patient cases with all related data
        const cases = await prisma.case.findMany({
            where: {
                patientId: session.user.id,
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                quotes: {
                    where: {
                        moderationStatus: 'APPROVED',
                    },
                    select: {
                        id: true,
                        status: true,
                        costMin: true,
                        costMax: true,
                        hospital: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
                payments: {
                    select: {
                        id: true,
                        status: true,
                        amount: true,
                        currency: true,
                    },
                },
                hospitalAssignments: {
                    include: {
                        hospital: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate stats
        const totalCases = cases.length;
        const activeCases = cases.filter((c) => !['COMPLETED', 'CLOSED'].includes(c.status)).length;
        const quotesReceived = cases.reduce((sum, c) => sum + c.quotes.length, 0);
        const pendingPayments = cases.filter((c) => 
            c.payments.some((p) => p.status === 'PENDING')
        ).length;

        // Get recent cases (last 5)
        const recentCases = cases.slice(0, 5).map((c) => ({
            id: c.id,
            treatment: c.treatmentType || 'N/A',
            hospital: c.hospitalAssignments[0]?.hospital?.name || 'Not assigned',
            status: c.status,
            date: c.createdAt.toISOString(),
        }));

        // Get upcoming appointments
        const appointments = await prisma.appointment.findMany({
            where: {
                caseId: { in: cases.map(c => c.id) },
                status: { not: 'CANCELLED' },
                date: { gte: new Date() },
            },
            include: {
                case: {
                    select: {
                        patient: { select: { name: true } },
                        assignedTo: { select: { name: true } }
                    }
                }
            },
            orderBy: { date: 'asc' },
            take: 5,
        });

        const upcomingAppointments = appointments.map(apt => ({
            id: apt.id,
            title: apt.title,
            description: apt.description,
            date: apt.date.toISOString(),
            duration: apt.duration,
            type: apt.type,
            status: apt.status,
            meetingLink: apt.meetingLink,
            videoCallProvider: apt.videoCallProvider,
            case: {
                assignedTo: apt.case.assignedTo ? { name: apt.case.assignedTo.name } : null,
                patient: apt.case.patient ? { name: apt.case.patient.name } : null,
            }
        }));

        return NextResponse.json({
            stats: {
                totalCases,
                activeCases,
                quotesReceived,
                pendingPayments,
                upcomingAppointments: upcomingAppointments.length,
            },
            recentCases,
            upcomingAppointments,
        });
    } catch (error: any) {
        console.error('Error fetching patient dashboard:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
