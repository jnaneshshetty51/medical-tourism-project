import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                        phone: true,
                                        country: true,
                                    },
                                },
                            },
                        },
                        quotes: {
                            where: { hospitalId: hospitalUser.hospitalId },
                            orderBy: { createdAt: 'desc' },
                        },
                        documents: {
                            where: { visibleToHospital: true },
                            orderBy: { createdAt: 'desc' },
                        },
                        messages: {
                            orderBy: { createdAt: 'desc' },
                            take: 10,
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                        history: {
                            orderBy: { createdAt: 'desc' },
                            take: 20,
                        },
                    },
                },
                hospital: true,
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        return NextResponse.json({ assignment, case: assignment.case });
    } catch (error) {
        console.error('Error fetching hospital case:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;
        const body = await req.json();

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        // Update assignment
        const updated = await prisma.caseHospitalAssignment.update({
            where: { id: assignment.id },
            data: {
                status: body.status,
                instructions: body.instructions,
                dueDate: body.dueDate ? new Date(body.dueDate) : null,
            },
        });

        // Create case history entry
        await prisma.caseHistory.create({
            data: {
                caseId,
                action: 'HOSPITAL_UPDATE',
                details: `Hospital updated case status to ${body.status}`,
                performedBy: session.user.id,
            },
        });

        return NextResponse.json({ assignment: updated });
    } catch (error) {
        console.error('Error updating hospital case:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

