import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { generateCaseReference } from '@/lib/case-utils';

export async function POST() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const casesWithoutRef = await prisma.case.findMany({
            where: {
                referenceNumber: null,
            },
            select: { id: true }
        });

        let updatedCount = 0;

        for (const c of casesWithoutRef) {
            await prisma.case.update({
                where: { id: c.id },
                data: {
                    referenceNumber: generateCaseReference(),
                },
            });
            updatedCount++;
        }

        return NextResponse.json({
            message: 'Backfill complete',
            totalFound: casesWithoutRef.length,
            updated: updatedCount
        });
    } catch (error) {
        console.error('Error backfilling case references:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
