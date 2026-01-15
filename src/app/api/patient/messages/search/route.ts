import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const query = searchParams.get('q');
        const caseId = searchParams.get('caseId');

        if (!query || query.trim().length < 2) {
            return NextResponse.json({ error: 'Search query must be at least 2 characters' }, { status: 400 });
        }

        // Build where clause
        // Note: SQLite doesn't support case-insensitive mode, so we'll use contains
        // Enhanced search to include sender name and case info
        const searchLower = query.toLowerCase();
        const where: any = {
            OR: [
                {
                    content: {
                        contains: query,
                    },
                },
                // Search in sender name (via relation)
                // This is a simplified approach - in production, you might want to use a search index
            ],
        };

        if (caseId) {
            // Verify access to case
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                select: { patientId: true, assignedToId: true },
            });

            if (!caseRecord || (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id)) {
                return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
            }

            where.caseId = caseId;
        } else {
            // Search across all cases the user has access to
            const userCases = await prisma.case.findMany({
                where: {
                    OR: [
                        { patientId: session.user.id },
                        { assignedToId: session.user.id },
                    ],
                },
                select: { id: true },
            });

            where.caseId = {
                in: userCases.map((c) => c.id),
            };
        }

        const messages = await prisma.message.findMany({
            where,
            include: {
                sender: { select: { name: true, role: true } },
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 50, // Limit results
        });

        return NextResponse.json({ messages, query });
    } catch (error) {
        console.error('Error searching messages:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

