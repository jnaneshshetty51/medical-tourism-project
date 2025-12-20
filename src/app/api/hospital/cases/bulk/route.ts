import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// PATCH bulk update cases
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            select: { hospitalId: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const { caseIds, status } = await request.json();

        if (!Array.isArray(caseIds) || !status) {
            return NextResponse.json(
                { error: 'Invalid request body' },
                { status: 400 }
            );
        }

        // Verify all cases belong to this hospital
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: {
                caseId: { in: caseIds },
                hospitalId: hospitalUser.hospitalId,
            },
            select: { caseId: true },
        });

        const validCaseIds = assignments.map(a => a.caseId);

        if (validCaseIds.length !== caseIds.length) {
            return NextResponse.json(
                { error: 'Some cases not found or not assigned to this hospital' },
                { status: 403 }
            );
        }

        // Update cases
        await prisma.case.updateMany({
            where: {
                id: { in: validCaseIds },
            },
            data: { status },
        });

        return NextResponse.json({ success: true, updated: validCaseIds.length });
    } catch (error) {
        console.error('Error bulk updating cases:', error);
        return NextResponse.json(
            { error: 'Failed to update cases' },
            { status: 500 }
        );
    }
}

// DELETE bulk delete cases (soft delete by removing assignments)
export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            select: { hospitalId: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const { caseIds } = await request.json();

        if (!Array.isArray(caseIds)) {
            return NextResponse.json(
                { error: 'Invalid request body' },
                { status: 400 }
            );
        }

        // Remove hospital assignments (soft delete)
        await prisma.caseHospitalAssignment.deleteMany({
            where: {
                caseId: { in: caseIds },
                hospitalId: hospitalUser.hospitalId,
            },
        });

        return NextResponse.json({ success: true, deleted: caseIds.length });
    } catch (error) {
        console.error('Error bulk deleting cases:', error);
        return NextResponse.json(
            { error: 'Failed to delete cases' },
            { status: 500 }
        );
    }
}












