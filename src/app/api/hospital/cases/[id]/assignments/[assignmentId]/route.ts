import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';

// DELETE /api/hospital/cases/[id]/assignments/[assignmentId]
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string; assignmentId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId, assignmentId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        // Verify assignment belongs to this case
        const assignment = await prisma.caseAssignment.findFirst({
            where: {
                id: assignmentId,
                caseId,
            },
            include: {
                doctor: {
                    select: {
                        hospitalId: true,
                    },
                },
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
        }

        // Verify doctor belongs to this hospital
        if (assignment.doctor.hospitalId !== hospitalId) {
            return NextResponse.json(
                { error: 'Assignment does not belong to your hospital' },
                { status: 403 }
            );
        }

        await prisma.caseAssignment.delete({
            where: { id: assignmentId },
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting case assignment:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
