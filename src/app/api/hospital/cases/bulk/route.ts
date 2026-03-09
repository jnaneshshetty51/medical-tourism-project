import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * PATCH /api/hospital/cases/bulk
 * Allows a hospital to update the status of multiple cases in one request.
 */
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        await requireHospitalSession(session);

        const body = await request.json();
        const { caseIds, status } = body;

        if (!Array.isArray(caseIds) || caseIds.length === 0) {
            return NextResponse.json(
                { error: 'caseIds must be a non-empty array' },
                { status: 400 }
            );
        }

        if (!status || typeof status !== 'string') {
            return NextResponse.json(
                { error: 'status is required' },
                { status: 400 }
            );
        }

        const result = await prisma.case.updateMany({
            where: { id: { in: caseIds } },
            data: { status },
        });

        return NextResponse.json({ success: true, updated: result.count });
    } catch (error: any) {
        console.error('Error bulk updating cases:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
