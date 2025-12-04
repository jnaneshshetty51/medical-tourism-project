import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const body = await request.json();
        const {
            hospitalId,
            procedureName,
            costMin,
            costMax,
            currency,
            hospitalStayDays,
            totalStayDays,
            inclusions,
            exclusions,
            isRecommended
        } = body;

        const quote = await prisma.quote.create({
            data: {
                caseId,
                hospitalId,
                procedureName,
                costMin: parseFloat(costMin),
                costMax: parseFloat(costMax),
                currency: currency || 'USD',
                hospitalStayDays: hospitalStayDays ? parseInt(hospitalStayDays) : null,
                totalStayDays: totalStayDays ? parseInt(totalStayDays) : null,
                inclusions,
                exclusions,
                isRecommended: isRecommended || false,
            },
            include: {
                hospital: {
                    select: { name: true }
                }
            }
        });

        // If this is the first quote, maybe update case status to QUOTE_SHARED?
        // For now, let's leave status update manual or separate.

        return NextResponse.json({ quote });
    } catch (error) {
        console.error('Error creating quote:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
