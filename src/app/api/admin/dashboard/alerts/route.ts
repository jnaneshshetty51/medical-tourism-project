import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const now = new Date();
        const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        const alerts: any[] = [];

        // 1. Overdue payments - Removed as Payment model doesn't have dueDate
        // const overduePayments = ...

        // 2. Pending travel requests
        const pendingTravelRequests = await prisma.travelRequest.findMany({
            where: {
                status: 'OPEN',
                createdAt: {
                    lt: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Older than 24 hours
                },
            },
            include: {
                travelPlan: {
                    include: {
                        case: {
                            include: {
                                patient: {
                                    select: { name: true },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
            take: 20,
        });

        pendingTravelRequests.forEach((request) => {
            const hoursPending = Math.floor(
                (now.getTime() - request.createdAt.getTime()) / (1000 * 60 * 60)
            );
            alerts.push({
                id: `pending-travel-${request.id}`,
                type: 'PENDING_TRAVEL_REQUEST',
                severity: 'medium',
                title: 'Pending Travel Request',
                message: `Travel request for ${request.type} has been pending for ${hoursPending} hour${hoursPending !== 1 ? 's' : ''}`,
                timestamp: request.createdAt,
                metadata: {
                    requestId: request.id,
                    caseId: request.travelPlan?.caseId,
                    requestType: request.type,
                    hoursPending,
                    patientName: request.travelPlan?.case?.patient?.name,
                },
                actionUrl: request.travelPlan?.caseId
                    ? `/admin/travel/${request.travelPlan.caseId}`
                    : '/admin/travel',
            });
        });

        // 3. Unassigned cases
        const unassignedCases = await prisma.case.findMany({
            where: {
                assignedToId: null,
                status: {
                    notIn: ['CLOSED', 'COMPLETED'],
                },
                createdAt: {
                    lt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // Older than 2 hours
                },
            },
            include: {
                patient: {
                    select: { name: true },
                },
            },
            orderBy: { createdAt: 'asc' },
            take: 20,
        });

        unassignedCases.forEach((caseItem) => {
            const hoursUnassigned = Math.floor(
                (now.getTime() - caseItem.createdAt.getTime()) / (1000 * 60 * 60)
            );
            alerts.push({
                id: `unassigned-case-${caseItem.id}`,
                type: 'UNASSIGNED_CASE',
                severity: 'high',
                title: 'Unassigned Case',
                message: `Case for ${caseItem.patient?.name || 'patient'} has been unassigned for ${hoursUnassigned} hour${hoursUnassigned !== 1 ? 's' : ''}`,
                timestamp: caseItem.createdAt,
                metadata: {
                    caseId: caseItem.id,
                    treatmentType: caseItem.treatmentType,
                    hoursUnassigned,
                    patientName: caseItem.patient?.name,
                },
                actionUrl: `/admin/cases/${caseItem.id}`,
            });
        });

        // 4. Upcoming appointments (next 24h)
        const upcomingAppointments = await prisma.appointment.findMany({
            where: {
                status: {
                    in: ['SCHEDULED', 'CONFIRMED'],
                },
                date: {
                    gte: now,
                    lte: next24Hours,
                },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: { name: true },
                        },
                        assignedTo: { select: { name: true } },
                    },
                },
            },
            orderBy: { date: 'asc' },
            take: 20,
        });

        upcomingAppointments.forEach((appointment) => {
            const hoursUntil = Math.floor(
                (appointment.date.getTime() - now.getTime()) / (1000 * 60 * 60)
            );
            alerts.push({
                id: `upcoming-appointment-${appointment.id}`,
                type: 'UPCOMING_APPOINTMENT',
                severity: 'info',
                title: 'Upcoming Appointment',
                message: `Appointment with ${appointment.case?.patient?.name || 'patient'} in ${hoursUntil} hour${hoursUntil !== 1 ? 's' : ''}`,
                timestamp: appointment.date,
                metadata: {
                    appointmentId: appointment.id,
                    caseId: appointment.caseId,
                    date: appointment.date,
                    hoursUntil,
                    patientName: appointment.case?.patient?.name,
                    assignedTo: appointment.case?.assignedTo?.name,
                },
                actionUrl: `/admin/appointments`,
            });
        });

        // 5. Expiring documents
        const expiringDocuments = await prisma.document.findMany({
            where: {
                expiresAt: {
                    gte: now,
                    lte: sevenDaysFromNow,
                },
                expiryWarningSent: false,
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: { name: true },
                        },
                    },
                },
            },
            orderBy: { expiresAt: 'asc' },
            take: 20,
        });

        expiringDocuments.forEach((document) => {
            const daysUntilExpiry = Math.floor(
                (document.expiresAt!.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
            );
            alerts.push({
                id: `expiring-document-${document.id}`,
                type: 'EXPIRING_DOCUMENT',
                severity: daysUntilExpiry <= 3 ? 'high' : 'medium',
                title: 'Expiring Document',
                message: `Document "${document.name}" expires in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}`,
                timestamp: document.expiresAt!,
                metadata: {
                    documentId: document.id,
                    caseId: document.caseId,
                    documentName: document.name,
                    daysUntilExpiry,
                    patientName: document.case?.patient?.name,
                },
                actionUrl: `/admin/cases/${document.caseId}`,
            });
        });

        // 6. Failed payment attempts
        const failedPayments = await prisma.payment.findMany({
            where: {
                status: 'FAILED',
                createdAt: {
                    gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
                },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: { name: true, email: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });

        failedPayments.forEach((payment) => {
            alerts.push({
                id: `failed-payment-${payment.id}`,
                type: 'FAILED_PAYMENT',
                severity: 'medium',
                title: 'Failed Payment Attempt',
                message: `Payment of $${payment.amount.toLocaleString()} failed for ${payment.case?.patient?.name || 'patient'}`,
                timestamp: payment.createdAt,
                metadata: {
                    paymentId: payment.id,
                    caseId: payment.caseId,
                    amount: payment.amount,
                    method: payment.type,
                    patientName: payment.case?.patient?.name,
                },
                actionUrl: `/admin/cases/${payment.caseId}`,
            });
        });

        // 7. Hospital Assignment SLA Breaches (Pendings past due date)
        const breachedHospitalAssignments = await prisma.caseHospitalAssignment.findMany({
            where: {
                status: 'PENDING',
                dueDate: {
                    lt: now,
                },
            },
            include: {
                hospital: { select: { name: true } },
                case: {
                    include: {
                        patient: { select: { name: true } },
                    },
                },
            },
            take: 10,
        });

        breachedHospitalAssignments.forEach((assignment) => {
            const hoursOverdue = Math.floor(
                (now.getTime() - (assignment.dueDate?.getTime() || 0)) / (1000 * 60 * 60)
            );
            alerts.push({
                id: `hospital-sla-breach-${assignment.id}`,
                type: 'HOSPITAL_SLA_BREACH',
                severity: 'high',
                title: 'Hospital SLA Breach',
                message: `${assignment.hospital?.name} has exceeded response SLA by ${hoursOverdue} hours`,
                timestamp: assignment.dueDate || assignment.createdAt,
                metadata: {
                    assignmentId: assignment.id,
                    caseId: assignment.caseId,
                    hospitalName: assignment.hospital?.name,
                    patientName: assignment.case?.patient?.name,
                    hoursOverdue,
                },
                actionUrl: `/admin/cases/${assignment.caseId}`,
            });
        });

        // 8. Doctor Assignment SLA Breaches (Assigned/Accepted past due date)
        const breachedDoctorAssignments = await prisma.caseAssignment.findMany({
            where: {
                status: { in: ['ASSIGNED', 'ACCEPTED'] },
                // @ts-ignore - Prisma field freshly added
                dueDate: {
                    lt: now,
                },
            },
            include: {
                doctor: { select: { name: true } },
                case: {
                    include: {
                        patient: { select: { name: true } },
                    },
                },
            },
            take: 10,
        });

        breachedDoctorAssignments.forEach((assignment: any) => {
            const hoursOverdue = Math.floor(
                (now.getTime() - (assignment.dueDate?.getTime() || 0)) / (1000 * 60 * 60)
            );
            alerts.push({
                id: `doctor-sla-breach-${assignment.id}`,
                type: 'DOCTOR_SLA_BREACH',
                severity: 'high',
                title: 'Doctor SLA Breach',
                message: `Dr. ${assignment.doctor?.name} has exceeded opinion SLA by ${hoursOverdue} hours`,
                timestamp: assignment.dueDate || assignment.assignedAt,
                metadata: {
                    assignmentId: assignment.id,
                    caseId: assignment.caseId,
                    doctorName: assignment.doctor?.name,
                    patientName: assignment.case?.patient?.name,
                    hoursOverdue,
                },
                actionUrl: `/admin/cases/${assignment.caseId}`,
            });
        });

        // 9. SLA violations (cases without response for 24+ hours)
        const casesWithoutResponse = await prisma.case.findMany({
            where: {
                status: {
                    notIn: ['CLOSED', 'COMPLETED'],
                },
                assignedToId: {
                    not: null,
                },
            },
            include: {
                patient: {
                    select: { name: true },
                },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    include: {
                        sender: { select: { role: true } },
                    },
                },
            },
            take: 50, // Check first 50 cases
        });

        casesWithoutResponse.forEach((caseItem) => {
            if (caseItem.messages.length > 0) {
                const lastMessage = caseItem.messages[0];
                const hoursSinceLastMessage = Math.floor(
                    (now.getTime() - lastMessage.createdAt.getTime()) / (1000 * 60 * 60)
                );

                // If last message was from patient and no response in 24+ hours
                if (
                    lastMessage.sender.role === 'PATIENT' &&
                    hoursSinceLastMessage >= 24
                ) {
                    alerts.push({
                        id: `sla-violation-${caseItem.id}`,
                        type: 'SLA_VIOLATION',
                        severity: 'high',
                        title: 'SLA Violation - No Response',
                        message: `No response to patient message for ${hoursSinceLastMessage} hours`,
                        timestamp: lastMessage.createdAt,
                        metadata: {
                            caseId: caseItem.id,
                            hoursSinceLastMessage,
                            patientName: caseItem.patient?.name,
                            lastMessageTime: lastMessage.createdAt,
                        },
                        actionUrl: `/admin/cases/${caseItem.id}`,
                    });
                }
            }
        });

        // Sort alerts by severity (high > medium > info) and then by timestamp
        const severityOrder: Record<string, number> = { high: 0, medium: 1, info: 2 };
        alerts.sort((a, b) => {
            const severityDiff = severityOrder[a.severity] - severityOrder[b.severity];
            if (severityDiff !== 0) return severityDiff;
            return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        });

        // Count alerts by type
        const alertCounts = {
            total: alerts.length,
            high: alerts.filter((a) => a.severity === 'high').length,
            medium: alerts.filter((a) => a.severity === 'medium').length,
            info: alerts.filter((a) => a.severity === 'info').length,
        };

        return NextResponse.json({
            alerts: alerts.slice(0, 50), // Limit to 50 most important alerts
            counts: alertCounts,
        });
    } catch (error) {
        console.error('Error fetching alerts:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

