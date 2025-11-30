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

        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '50');
        const since = searchParams.get('since'); // ISO timestamp for incremental updates

        const activities: any[] = [];

        // Get activities from various sources
        const [
            recentCases,
            recentPayments,
            recentQuotes,
            recentAppointments,
            recentDocuments,
            recentTravelRequests,
            recentCaseHistory,
            recentStatusChanges
        ] = await Promise.all([
            // New cases
            prisma.case.findMany({
                where: since ? { createdAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    patient: {
                        include: {
                            user: { select: { name: true, email: true } }
                        }
                    }
                }
            }),
            // Payments
            prisma.payment.findMany({
                where: since ? { createdAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } }
                                }
                            }
                        }
                    }
                }
            }),
            // Quotes
            prisma.quote.findMany({
                where: since ? { createdAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } }
                                }
                            }
                        }
                    }
                }
            }),
            // Appointments
            prisma.appointment.findMany({
                where: since ? { createdAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } }
                                }
                            }
                        }
                    },
                    assignedTo: { select: { name: true } }
                }
            }),
            // Documents
            prisma.document.findMany({
                where: since ? { createdAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } }
                                }
                            }
                        }
                    },
                    uploadedBy: { select: { name: true } }
                }
            }),
            // Travel requests
            prisma.travelRequest.findMany({
                where: since ? { createdAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    travelPlan: {
                        include: {
                            case: {
                                include: {
                                    patient: {
                                        include: {
                                            user: { select: { name: true } }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }),
            // Case history (status changes, notes, etc.)
            prisma.caseHistory.findMany({
                where: since ? { createdAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } }
                                }
                            }
                        }
                    },
                    createdBy: { select: { name: true, role: true } }
                }
            }),
            // Status changes from cases
            prisma.case.findMany({
                where: since ? { updatedAt: { gt: new Date(since) } } : {},
                take: limit,
                orderBy: { updatedAt: 'desc' },
                include: {
                    patient: {
                        include: {
                            user: { select: { name: true } }
                        }
                    }
                }
            })
        ]);

        // Transform cases into activities
        recentCases.forEach(c => {
            activities.push({
                id: `case-${c.id}`,
                type: 'CASE_CREATED',
                title: 'New Case Created',
                description: `${c.patient?.user?.name || 'Patient'} created a new case for ${c.treatmentType || 'treatment'}`,
                timestamp: c.createdAt,
                caseId: c.id,
                caseTitle: c.treatmentType,
                patientName: c.patient?.user?.name,
                metadata: {
                    destination: c.destinationCity,
                    status: c.status
                }
            });
        });

        // Transform payments into activities
        recentPayments.forEach(p => {
            if (p.status === 'SUCCESS') {
                activities.push({
                    id: `payment-${p.id}`,
                    type: 'PAYMENT_RECEIVED',
                    title: 'Payment Received',
                    description: `Payment of $${p.amount.toLocaleString()} received for case ${p.case?.patient?.user?.name || 'N/A'}`,
                    timestamp: p.createdAt,
                    caseId: p.caseId,
                    caseTitle: p.case?.treatmentType,
                    patientName: p.case?.patient?.user?.name,
                    metadata: {
                        amount: p.amount,
                        method: p.method,
                        status: p.status
                    }
                });
            }
        });

        // Transform quotes into activities
        recentQuotes.forEach(q => {
            activities.push({
                id: `quote-${q.id}`,
                type: q.status === 'ACCEPTED' ? 'QUOTE_ACCEPTED' : 'QUOTE_SHARED',
                title: q.status === 'ACCEPTED' ? 'Quote Accepted' : 'Quote Shared',
                description: `Quote ${q.status === 'ACCEPTED' ? 'accepted' : 'shared'} for ${q.case?.patient?.user?.name || 'patient'}`,
                timestamp: q.createdAt,
                caseId: q.caseId,
                caseTitle: q.case?.treatmentType,
                patientName: q.case?.patient?.user?.name,
                metadata: {
                    amount: q.totalAmount,
                    status: q.status
                }
            });
        });

        // Transform appointments into activities
        recentAppointments.forEach(a => {
            activities.push({
                id: `appointment-${a.id}`,
                type: 'APPOINTMENT_SCHEDULED',
                title: 'Appointment Scheduled',
                description: `Appointment scheduled for ${a.case?.patient?.user?.name || 'patient'} on ${new Date(a.date).toLocaleDateString()}`,
                timestamp: a.createdAt,
                caseId: a.caseId,
                caseTitle: a.case?.treatmentType,
                patientName: a.case?.patient?.user?.name,
                metadata: {
                    date: a.date,
                    assignedTo: a.assignedTo?.name,
                    status: a.status
                }
            });
        });

        // Transform documents into activities
        recentDocuments.forEach(d => {
            activities.push({
                id: `document-${d.id}`,
                type: 'DOCUMENT_UPLOADED',
                title: 'Document Uploaded',
                description: `Document "${d.name}" uploaded for case ${d.case?.patient?.user?.name || 'N/A'}`,
                timestamp: d.createdAt,
                caseId: d.caseId,
                caseTitle: d.case?.treatmentType,
                patientName: d.case?.patient?.user?.name,
                metadata: {
                    documentName: d.name,
                    uploadedBy: d.uploadedBy?.name,
                    type: d.type
                }
            });
        });

        // Transform travel requests into activities
        recentTravelRequests.forEach(tr => {
            activities.push({
                id: `travel-${tr.id}`,
                type: 'TRAVEL_REQUEST_CREATED',
                title: 'Travel Request Created',
                description: `Travel assistance requested: ${tr.type} for ${tr.travelPlan?.case?.patient?.user?.name || 'patient'}`,
                timestamp: tr.createdAt,
                caseId: tr.travelPlan?.caseId,
                caseTitle: tr.travelPlan?.case?.treatmentType,
                patientName: tr.travelPlan?.case?.patient?.user?.name,
                metadata: {
                    requestType: tr.type,
                    status: tr.status
                }
            });
        });

        // Transform case history into activities
        recentCaseHistory.forEach(ch => {
            // Skip if it's a status change (handled separately)
            if (ch.eventType?.includes('STATUS')) {
                return;
            }

            activities.push({
                id: `history-${ch.id}`,
                type: 'CASE_ACTIVITY',
                title: 'Case Activity',
                description: ch.description || ch.eventType || 'Case activity',
                timestamp: ch.createdAt,
                caseId: ch.caseId,
                caseTitle: ch.case?.treatmentType,
                patientName: ch.case?.patient?.user?.name,
                metadata: {
                    eventType: ch.eventType,
                    createdBy: ch.createdBy?.name,
                    role: ch.createdBy?.role
                }
            });
        });

        // Transform status changes into activities
        recentStatusChanges.forEach(c => {
            // Only include if updated recently (within last hour) to avoid duplicates
            const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
            if (c.updatedAt > oneHourAgo && c.updatedAt.getTime() !== c.createdAt.getTime()) {
                activities.push({
                    id: `status-${c.id}-${c.updatedAt.getTime()}`,
                    type: 'STATUS_CHANGED',
                    title: 'Case Status Changed',
                    description: `Case status changed to ${c.status} for ${c.patient?.user?.name || 'patient'}`,
                    timestamp: c.updatedAt,
                    caseId: c.id,
                    caseTitle: c.treatmentType,
                    patientName: c.patient?.user?.name,
                    metadata: {
                        status: c.status
                    }
                });
            }
        });

        // Sort all activities by timestamp (most recent first)
        activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        // Limit to requested number
        const limitedActivities = activities.slice(0, limit);

        return NextResponse.json({
            activities: limitedActivities,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error fetching activity stream:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

