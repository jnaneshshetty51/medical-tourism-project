import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

interface Task {
    id: string;
    type: 'new_case' | 'pending_approval' | 'overdue_response' | 'pending_verification' | 'pending_payment' | 'pending_document';
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    dueDate?: string;
    isOverdue: boolean;
    count: number;
    url: string;
    metadata?: {
        caseId?: string;
        patientName?: string;
        amount?: number;
        currency?: string;
        daysOverdue?: number;
    };
}

/**
 * GET /api/admin/dashboard/daily-tasks
 * Get daily task list for admin dashboard
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const tasks: Task[] = [];
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        // 1. New Cases (created today, not yet assigned)
        const newCases = await prisma.case.findMany({
            where: {
                status: 'NEW',
                assignedToId: null,
                createdAt: {
                    gte: today,
                },
            },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        if (newCases.length > 0) {
            tasks.push({
                id: 'new-cases',
                type: 'new_case',
                title: 'New Cases Requiring Assignment',
                description: `${newCases.length} new case${newCases.length > 1 ? 's' : ''} created today need to be assigned to staff`,
                priority: 'high',
                isOverdue: false,
                count: newCases.length,
                url: '/admin/cases?status=NEW&assignedTo=unassigned',
                metadata: {
                    patientName: newCases[0]?.patient?.user?.name || newCases[0]?.patient?.user?.email,
                },
            });
        }

        // 2. Cases Pending Review
        const pendingReviewCases = await prisma.case.findMany({
            where: {
                status: 'PENDING_REVIEW',
            },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        if (pendingReviewCases.length > 0) {
            tasks.push({
                id: 'pending-review',
                type: 'pending_approval',
                title: 'Cases Pending Review',
                description: `${pendingReviewCases.length} case${pendingReviewCases.length > 1 ? 's' : ''} waiting for admin review`,
                priority: 'high',
                isOverdue: false,
                count: pendingReviewCases.length,
                url: '/admin/cases?status=PENDING_REVIEW',
            });
        }

        // 3. Quotes Pending Approval
        const pendingQuotes = await prisma.quote.findMany({
            where: {
                moderationStatus: 'PENDING',
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        name: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        if (pendingQuotes.length > 0) {
            tasks.push({
                id: 'pending-quotes',
                type: 'pending_approval',
                title: 'Quotes Pending Approval',
                description: `${pendingQuotes.length} quote${pendingQuotes.length > 1 ? 's' : ''} waiting for moderation`,
                priority: 'medium',
                isOverdue: false,
                count: pendingQuotes.length,
                url: '/admin/quotes?moderationStatus=PENDING',
            });
        }

        // 4. Medical Opinions Pending Approval
        const pendingMedicalOpinions = await prisma.medicalOpinion.findMany({
            where: {
                status: { in: ['SUBMITTED', 'REVISION_REQUESTED'] },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        name: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        if (pendingMedicalOpinions.length > 0) {
            tasks.push({
                id: 'pending-medical-opinions',
                type: 'pending_approval',
                title: 'Medical Opinions Pending Approval',
                description: `${pendingMedicalOpinions.length} medical opinion${pendingMedicalOpinions.length > 1 ? 's' : ''} waiting for review`,
                priority: 'medium',
                isOverdue: false,
                count: pendingMedicalOpinions.length,
                url: '/admin/cases?tab=medical-opinions',
            });
        }

        // 5. Doctors Pending Verification
        const pendingDoctors = await prisma.doctor.findMany({
            where: {
                verificationStatus: 'PENDING',
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        if (pendingDoctors.length > 0) {
            tasks.push({
                id: 'pending-doctor-verification',
                type: 'pending_verification',
                title: 'Doctors Pending Verification',
                description: `${pendingDoctors.length} doctor${pendingDoctors.length > 1 ? 's' : ''} waiting for credential verification`,
                priority: 'high',
                isOverdue: false,
                count: pendingDoctors.length,
                url: '/admin/doctors/verification?status=PENDING',
            });
        }

        // 6. Overdue Case Responses (cases that haven't been updated in 48+ hours)
        const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
        const overdueCases = await prisma.case.findMany({
            where: {
                status: { in: ['NEW', 'QUOTE_SHARED', 'IN_PROGRESS'] },
                updatedAt: {
                    lt: twoDaysAgo,
                },
            },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                updatedAt: 'asc',
            },
        });

        if (overdueCases.length > 0) {
            const oldestCase = overdueCases[0];
            const daysOverdue = Math.floor((now.getTime() - new Date(oldestCase.updatedAt).getTime()) / (1000 * 60 * 60 * 24));

            tasks.push({
                id: 'overdue-cases',
                type: 'overdue_response',
                title: 'Cases Requiring Follow-up',
                description: `${overdueCases.length} case${overdueCases.length > 1 ? 's' : ''} haven't been updated in 48+ hours`,
                priority: 'high',
                isOverdue: true,
                count: overdueCases.length,
                url: '/admin/cases?overdue=true',
                metadata: {
                    daysOverdue,
                },
            });
        }

        // 7. Overdue Tasks
        const overdueTasks = await prisma.caseTask.findMany({
            where: {
                status: 'PENDING',
                dueDate: {
                    lt: now,
                },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        name: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                dueDate: 'asc',
            },
        });

        if (overdueTasks.length > 0) {
            const oldestTask = overdueTasks[0];
            const daysOverdue = oldestTask.dueDate
                ? Math.floor((now.getTime() - new Date(oldestTask.dueDate).getTime()) / (1000 * 60 * 60 * 24))
                : 0;

            tasks.push({
                id: 'overdue-tasks',
                type: 'overdue_response',
                title: 'Overdue Tasks',
                description: `${overdueTasks.length} task${overdueTasks.length > 1 ? 's' : ''} past their due date`,
                priority: 'high',
                isOverdue: true,
                dueDate: oldestTask.dueDate?.toISOString(),
                count: overdueTasks.length,
                url: '/admin/cases?overdueTasks=true',
                metadata: {
                    daysOverdue,
                },
            });
        }

        // 8. Pending Payments (high value or critical)
        const pendingPayments = await prisma.payment.findMany({
            where: {
                status: { in: ['PENDING', 'REQUESTED'] },
                amount: {
                    gte: 1000, // Only show payments >= $1000
                },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        name: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 10,
        });

        if (pendingPayments.length > 0) {
            const totalAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
            tasks.push({
                id: 'pending-payments',
                type: 'pending_payment',
                title: 'High-Value Pending Payments',
                description: `${pendingPayments.length} payment${pendingPayments.length > 1 ? 's' : ''} totaling ${pendingPayments[0]?.currency || 'USD'} ${totalAmount.toLocaleString()}`,
                priority: 'medium',
                isOverdue: false,
                count: pendingPayments.length,
                url: '/admin/payments?status=PENDING',
                metadata: {
                    amount: totalAmount,
                    currency: pendingPayments[0]?.currency || 'USD',
                },
            });
        }

        // 9. Cases with Missing Documents
        const casesWithMissingDocs = await prisma.case.findMany({
            where: {
                status: { in: ['NEW', 'QUOTE_SHARED'] },
                documents: {
                    not: null,
                },
            },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        const casesNeedingDocs = casesWithMissingDocs.filter((c) => {
            if (!c.documents) return false;
            try {
                const docs = JSON.parse(c.documents);
                return docs.some((doc: any) => doc.required && !doc.uploaded);
            } catch {
                return false;
            }
        });

        if (casesNeedingDocs.length > 0) {
            tasks.push({
                id: 'missing-documents',
                type: 'pending_document',
                title: 'Cases with Missing Documents',
                description: `${casesNeedingDocs.length} case${casesNeedingDocs.length > 1 ? 's' : ''} require document uploads`,
                priority: 'low',
                isOverdue: false,
                count: casesNeedingDocs.length,
                url: '/admin/cases?missingDocuments=true',
            });
        }

        // Sort tasks by priority (high first) and then by overdue status
        tasks.sort((a, b) => {
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
            if (priorityDiff !== 0) return priorityDiff;
            if (a.isOverdue && !b.isOverdue) return -1;
            if (!a.isOverdue && b.isOverdue) return 1;
            return 0;
        });

        return NextResponse.json({ tasks });
    } catch (error) {
        console.error('Error fetching daily tasks:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

