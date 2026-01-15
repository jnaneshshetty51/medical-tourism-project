import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sanitizeCaseListForDoctor } from '@/lib/doctor-data-filter';

/**
 * GET /api/doctor/dashboard
 * Get doctor dashboard data with statistics and recent cases
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find the doctor record associated with this user
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Get all case assignments for this doctor
        const assignments = await prisma.caseAssignment.findMany({
            where: { doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                country: true,
                            },
                        },
                    },
                },
            },
            orderBy: { assignedAt: 'desc' },
        });

        // Calculate statistics
        const totalCases = assignments.length;
        const activeCases = assignments.filter(
            (a) => a.case.status !== 'CLOSED' && a.case.status !== 'COMPLETED'
        ).length;
        const pendingOpinions = assignments.filter(
            (a) => a.case.status === 'PENDING_OPINION' || a.case.status === 'REVIEW'
        ).length;
        const completedCases = assignments.filter(
            (a) => a.case.status === 'COMPLETED'
        ).length;

        // New metrics for Dashboard Widgets
        const newCasesPending = assignments.filter(
            (a) => a.case.status === 'NEW' || a.case.status === 'PENDING_OPINION'
        ).length;
        const casesUnderReview = assignments.filter(
            (a) => a.case.status === 'REVIEW' || a.case.status === 'IN_PROGRESS'
        ).length;
        const opinionsSubmitted = assignments.filter(
            (a) => a.status === 'COMPLETED' || a.case.status === 'OPINION_SUBMITTED'
        ).length;
        const revisionsRequested = assignments.filter(
            (a) => a.status === 'REVISION_REQUESTED'
        ).length;

        // Calculate average response time (in hours)
        const completedAssignments = assignments.filter((a) => a.status === 'COMPLETED');
        let averageResponseTimeHours = 0;
        if (completedAssignments.length > 0) {
            const totalResponseTime = completedAssignments.reduce((acc, a) => {
                const responseTime = new Date(a.updatedAt).getTime() - new Date(a.assignedAt).getTime();
                return acc + responseTime;
            }, 0);
            averageResponseTimeHours = totalResponseTime / completedAssignments.length / (1000 * 60 * 60);
        }

        // Format average response time as string
        let averageResponseTime = '--';
        if (averageResponseTimeHours > 0) {
            if (averageResponseTimeHours < 24) {
                averageResponseTime = `${Math.round(averageResponseTimeHours)}h`;
            } else {
                const days = Math.floor(averageResponseTimeHours / 24);
                const hours = Math.round(averageResponseTimeHours % 24);
                averageResponseTime = `${days}d ${hours}h`;
            }
        }

        const totalCasesReviewed = completedCases;

        // Get unique patient count
        const uniquePatientIds = new Set(
            assignments.map((a) => a.case.patientId).filter(Boolean)
        );
        const patientCount = uniquePatientIds.size;

        // Get today's appointments
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayAppointmentsList = await prisma.appointment.findMany({
            where: {
                caseId: { in: assignments.map((a) => a.caseId) },
                date: {
                    gte: today,
                    lt: tomorrow,
                },
                status: { not: 'CANCELLED' },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: { date: 'asc' },
        });

        const todayAppointments = todayAppointmentsList.length;

        // Get recent cases (last 5)
        const recentCases = assignments.slice(0, 5).map((a) => ({
            id: a.case.id,
            treatmentType: a.case.treatmentType || 'N/A',
            status: a.case.status,
            referenceNumber: a.case.referenceNumber || 'N/A',
            patient: {
                name: a.case.patient?.name || 'Unknown Patient',
                country: a.case.patient?.country || null,
            },
            assignmentStatus: a.status,
            assignedAt: a.assignedAt.toISOString(),
        }));

        // Sanitize recent cases
        const sanitizedRecentCases = sanitizeCaseListForDoctor(recentCases);

        // Calculate average rating (placeholder - would need proper rating system)
        const averageRating = 0; // Placeholder - can be implemented when rating system is added

        return NextResponse.json({
            stats: {
                totalCases,
                activeCases,
                pendingOpinions,
                completedCases,
                patientCount,
                todayAppointments,
                averageRating: Number(averageRating.toFixed(2)),
                // New metrics
                newCasesPending,
                casesUnderReview,
                opinionsSubmitted,
                revisionsRequested,
                averageResponseTime,
                totalCasesReviewed,
            },
            recentCases: sanitizedRecentCases,
            todayAppointments: todayAppointmentsList.map((apt) => ({
                id: apt.id,
                title: apt.title || 'Appointment',
                date: apt.date.toISOString(),
                duration: apt.duration || 30,
                type: apt.type || 'CONSULTATION',
                status: apt.status,
                patient: apt.case.patient?.name || 'Unknown',
                caseId: apt.caseId,
            })),
        });
    } catch (error: any) {
        console.error('Error fetching doctor dashboard:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
