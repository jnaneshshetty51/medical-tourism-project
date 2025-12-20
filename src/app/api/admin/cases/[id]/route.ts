import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin, isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { getUnifiedTimeline } from '@/lib/timeline-utils';
import { validatePatientProfile } from '@/lib/profile-validation';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { id: caseId } = await params;
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: true,
                quotes: {
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                            },
                        },
                    },
                },
                medicalOpinions: {
                    include: {
                        doctor: {
                            select: {
                                id: true,
                                name: true,
                                specialization: true,
                            },
                        },
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                payments: true,
                notes: true,
                history: {
                    orderBy: { createdAt: 'desc' },
                },
                tasks: {
                    include: {
                        assignedTo: {
                            select: { name: true }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                },
                assignedTo: true,
                files: {
                    orderBy: { createdAt: 'desc' },
                    where: { isLatest: true }
                },
                hospitalAssignments: {
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                            }
                        },
                        createdBy: {
                            select: { id: true, name: true, email: true }
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
                messages: {
                    include: {
                        sender: {
                            select: { id: true, name: true, role: true }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                },
                review: true,
                travelPlan: true,
                travelCoordination: {
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                            },
                        },
                    },
                },
            },
        });
        if (!caseRecord) return NextResponse.json({ error: 'Case not found' }, { status: 404 });

        // Parse JSON fields
        const responseCase = {
            ...caseRecord,
            medicalInfo: caseRecord.medicalInfo ? JSON.parse(caseRecord.medicalInfo) : null,
            documents: caseRecord.documents ? JSON.parse(caseRecord.documents) : [],
            unifiedTimeline: getUnifiedTimeline(caseRecord, 'ADMIN'),
            profileValidation: await validatePatientProfile(caseRecord.patientId, caseId)
        };

        return NextResponse.json({ case: responseCase });
    } catch (error) {
        console.error('Error fetching case:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const { id: caseId } = await params;
        const body = await request.json();
        const { status, assignedToId, medicalInfo, ...rest } = body;
        const updateData: any = { ...rest };

        // Validate status transition if status is being changed
        if (status) {
            const { canTransitionStatus, getValidNextStatuses } = await import('@/lib/case-status-validation');

            // Fetch current case to get current status
            const currentCase = await prisma.case.findUnique({
                where: { id: caseId },
                select: { status: true },
            });

            if (!currentCase) {
                return NextResponse.json({ error: 'Case not found' }, { status: 404 });
            }

            // Validate the status transition
            const validation = canTransitionStatus(
                currentCase.status as any,
                status,
                session.user.role as any
            );

            if (!validation.allowed) {
                const allowedStatuses = getValidNextStatuses(
                    currentCase.status as any,
                    session.user.role as any
                );

                return NextResponse.json(
                    {
                        error: 'Status transition not allowed',
                        reason: validation.reason,
                        currentStatus: currentCase.status,
                        attemptedStatus: status,
                        allowedStatuses,
                    },
                    { status: 403 }
                );
            }

            updateData.status = status;
        }

        if (assignedToId) updateData.assignedToId = assignedToId;
        if (medicalInfo) updateData.medicalInfo = JSON.stringify(medicalInfo);
        const updatedCase = await prisma.case.update({
            where: { id: caseId },
            data: updateData,
            include: { patient: true, assignedTo: true },
        });
        return NextResponse.json({ case: updatedCase });
    } catch (error) {
        console.error('Error updating case:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const { id: caseId } = await params;
        await prisma.case.delete({ where: { id: caseId } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting case:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
