import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, sanitizeCaseListForDoctor } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/doctor/dashboard
 * Get doctor dashboard data with statistics and recent cases
 */
router.get(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Find the doctor record associated with this user
            const doctor = await prisma.doctor.findFirst({
                where: { userId },
                include: { hospital: true },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor profile not found' });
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

            // Get case IDs for this doctor
            const caseIds = assignments.map((a) => a.caseId);

            // Get medical opinions for these cases
            const medicalOpinions = await prisma.medicalOpinion.findMany({
                where: {
                    caseId: { in: caseIds },
                    doctorId: doctor.id,
                },
                orderBy: { createdAt: 'desc' },
            });

            // Calculate statistics
            const totalCases = assignments.length;
            const activeCases = assignments.filter(
                (a) => a.case.status !== 'CLOSED' && a.case.status !== 'COMPLETED'
            ).length;
            const pendingOpinions = assignments.filter(
                (a) => a.status === 'PENDING' || a.status === 'ASSIGNED'
            ).length;
            const completedCases = assignments.filter(
                (a) => a.case.status === 'COMPLETED' || a.case.status === 'CLOSED'
            ).length;

            // Enhanced metrics
            // New cases pending (assigned in last 7 days with status ASSIGNED or PENDING)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const newCasesPending = assignments.filter(
                (a) =>
                    (a.status === 'ASSIGNED' || a.status === 'PENDING') &&
                    new Date(a.assignedAt) >= sevenDaysAgo
            ).length;

            // Cases under review (have DRAFT opinion)
            const casesWithDraftOpinions = new Set(
                medicalOpinions
                    .filter((o) => o.status === 'DRAFT')
                    .map((o) => o.caseId)
            );
            const casesUnderReview = casesWithDraftOpinions.size;

            // Opinions submitted (cases with SUBMITTED, APPROVED, or SHARED_WITH_PATIENT opinions)
            const casesWithSubmittedOpinions = new Set(
                medicalOpinions
                    .filter(
                        (o) =>
                            o.status === 'SUBMITTED' ||
                            o.status === 'APPROVED' ||
                            o.status === 'SHARED_WITH_PATIENT'
                    )
                    .map((o) => o.caseId)
            );
            const opinionsSubmitted = casesWithSubmittedOpinions.size;

            // Revisions requested (cases with REVISION_REQUESTED moderation status)
            const casesWithRevisionRequested = new Set(
                medicalOpinions
                    .filter((o) => o.moderationStatus === 'REVISION_REQUESTED')
                    .map((o) => o.caseId)
            );
            const revisionsRequested = casesWithRevisionRequested.size;

            // Calculate average response time (time from assignment to opinion submission)
            const responseTimes: number[] = [];
            for (const assignment of assignments) {
                const opinion = medicalOpinions.find(
                    (o) =>
                        o.caseId === assignment.caseId &&
                        o.doctorId === doctor.id &&
                        (o.status === 'SUBMITTED' ||
                            o.status === 'APPROVED' ||
                            o.status === 'SHARED_WITH_PATIENT')
                );
                if (opinion) {
                    const assignedTime = new Date(assignment.assignedAt).getTime();
                    const submittedTime = new Date(opinion.createdAt).getTime();
                    const responseTimeHours = (submittedTime - assignedTime) / (1000 * 60 * 60);
                    if (responseTimeHours > 0) {
                        responseTimes.push(responseTimeHours);
                    }
                }
            }
            const averageResponseTimeHours =
                responseTimes.length > 0
                    ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
                    : 0;

            // Format average response time
            let averageResponseTime = '--';
            if (averageResponseTimeHours > 0) {
                if (averageResponseTimeHours < 24) {
                    averageResponseTime = `${Math.round(averageResponseTimeHours)}h`;
                } else if (averageResponseTimeHours < 168) {
                    averageResponseTime = `${Math.round(averageResponseTimeHours / 24)}d`;
                } else {
                    averageResponseTime = `${Math.round(averageResponseTimeHours / 168)}w`;
                }
            }

            // Total cases reviewed (cases with at least one submitted/approved opinion)
            const totalCasesReviewed = casesWithSubmittedOpinions.size;

            // Get recent cases (last 5)
            const recentCases = assignments.slice(0, 5).map((a) => ({
                id: a.case.id,
                treatmentType: a.case.treatmentType,
                status: a.case.status,
                referenceNumber: a.case.referenceNumber,
                createdAt: a.case.createdAt,
                patient: {
                    name: a.case.patient?.name || 'Unknown Patient',
                    country: a.case.patient?.country || null,
                },
                assignmentStatus: a.status,
            }));

            // Get today's appointments (if appointments are implemented)
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const todayAppointments = await prisma.appointment.findMany({
                where: {
                    date: {
                        gte: today,
                        lt: tomorrow,
                    },
                    case: {
                        caseAssignments: {
                            some: {
                                doctorId: doctor.id,
                            },
                        },
                    },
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

            // Get patient count (unique patients from assigned cases)
            const uniquePatientIds = new Set(
                assignments
                    .map((a) => a.case.patientId)
                    .filter((id): id is string => id !== null)
            );
            const patientCount = uniquePatientIds.size;

            // Calculate average rating if available
            // This would come from reviews/testimonials if implemented
            const averageRating = 4.8; // Placeholder - would need reviews table

            // Calculate weekly activity data (last 7 days)
            const weeklyActivity: number[] = [];
            for (let i = 6; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                date.setHours(0, 0, 0, 0);
                const nextDate = new Date(date);
                nextDate.setDate(nextDate.getDate() + 1);

                // Count opinions submitted on this day
                const count = medicalOpinions.filter(
                    (o) =>
                        o.status === 'SUBMITTED' ||
                        o.status === 'APPROVED' ||
                        o.status === 'SHARED_WITH_PATIENT'
                ).filter((o) => {
                    const opinionDate = new Date(o.createdAt);
                    return opinionDate >= date && opinionDate < nextDate;
                }).length;

                weeklyActivity.push(count);
            }

            const stats = {
                totalCases,
                activeCases,
                pendingOpinions,
                completedCases,
                patientCount,
                todayAppointments: todayAppointments.length,
                averageRating,
                // Enhanced metrics
                newCasesPending,
                casesUnderReview,
                opinionsSubmitted,
                revisionsRequested,
                averageResponseTime,
                totalCasesReviewed,
            };

            // Sanitize recent cases
            const sanitizedRecentCases = sanitizeCaseListForDoctor(recentCases);

            return res.json({
                stats,
                recentCases: sanitizedRecentCases,
                todayAppointments: todayAppointments.map((apt) => ({
                    id: apt.id,
                    title: apt.title,
                    date: apt.date,
                    duration: apt.duration,
                    type: apt.type,
                    status: apt.status,
                    patient: apt.case.patient?.name || 'Unknown',
                    caseId: apt.caseId,
                })),
                weeklyActivity, // Add weekly activity data
            });
        } catch (error: any) {
            console.error('Error fetching doctor dashboard:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
