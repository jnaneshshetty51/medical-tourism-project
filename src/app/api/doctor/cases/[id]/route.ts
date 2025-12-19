import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'DOCTOR') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;

        // Find the doctor record associated with this user
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Verify doctor is assigned to this case
        const assignment = await prisma.caseAssignment.findFirst({
            where: { caseId, doctorId: doctor.id },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                phone: true,
                                country: true,
                                avatar: true,
                            },
                        },
                        history: {
                            orderBy: { createdAt: 'desc' },
                            take: 10,
                        },
                        files: {
                            where: { visibleToHospital: true }, // Doctors see what hospital sees
                            orderBy: { createdAt: 'desc' },
                        },
                        messages: {
                            orderBy: { createdAt: 'desc' },
                            take: 20,
                            include: {
                                sender: {
                                    select: { name: true, role: true }
                                }
                            }
                        }
                    },
                },
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Access denied or assignment not found' }, { status: 403 });
        }

        const result = {
            id: assignment.case.id,
            status: assignment.case.status,
            treatmentType: assignment.case.treatmentType,
            medicalInfo: assignment.case.medicalInfo ? JSON.parse(assignment.case.medicalInfo) : null,
            patient: assignment.case.patient,
            assignment: {
                role: assignment.role,
                status: assignment.status,
                notes: assignment.notes,
                assignedAt: assignment.assignedAt,
            },
            history: assignment.case.history,
            documents: assignment.case.files,
            messages: assignment.case.messages,
        };

        return NextResponse.json({ case: result });
    } catch (error: any) {
        console.error('Error fetching doctor case detail:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
