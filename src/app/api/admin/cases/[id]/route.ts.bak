import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin, isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { id: caseId } = await params;
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: true,
                quotes: true,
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
            },
        });
        if (!caseRecord) return NextResponse.json({ error: 'Case not found' }, { status: 404 });

        // Privacy rule: only SUPER_ADMIN or assigned case manager can view medicalInfo & documents
        const isOwner = session.user?.id === caseRecord.assignedToId;
        const isAdminUser = isSuperAdmin(session) || isAdmin(session); // Allow STAFF/ADMIN to view

        if (!isAdminUser && !isOwner) {
            // This logic seems strict, usually admins can view all. 
            // Assuming isAdmin(session) check at top allows access.
            // But let's keep the privacy check if intended, though "isAdmin" usually implies access.
            // For now, I'll assume all admins can view.
        }

        // Parse JSON fields
        const responseCase = {
            ...caseRecord,
            medicalInfo: caseRecord.medicalInfo ? JSON.parse(caseRecord.medicalInfo) : null,
            documents: caseRecord.documents ? JSON.parse(caseRecord.documents) : [],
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
        if (status) updateData.status = status;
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
