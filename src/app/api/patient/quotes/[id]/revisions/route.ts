import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET - Fetch revision history for a quote
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // Get the quote and verify it belongs to the patient's case
        const quote = await prisma.quote.findUnique({
            where: { id },
            include: {
                case: {
                    select: {
                        patientId: true,
                    },
                },
            },
        });

        if (!quote) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        // Verify the case belongs to the logged-in patient
        if (quote.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Fetch revision history
        const revisions = await prisma.quoteRevision.findMany({
            where: { quoteId: id },
            orderBy: { versionNumber: 'asc' },
            include: {
                quote: {
                    select: {
                        id: true,
                        procedureName: true,
                        hospital: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        // Format revisions with parsed changes
        const formattedRevisions = revisions.map((revision) => ({
            id: revision.id,
            versionNumber: revision.versionNumber,
            changedBy: revision.changedBy,
            changedByRole: revision.changedByRole,
            changeReason: revision.changeReason,
            createdAt: revision.createdAt,
            changes: revision.changes ? JSON.parse(revision.changes) : null,
            snapshot: {
                procedureName: revision.procedureName,
                costMin: revision.costMin,
                costMax: revision.costMax,
                currency: revision.currency,
                hospitalStayDays: revision.hospitalStayDays,
                totalStayDays: revision.totalStayDays,
                roomType: revision.roomType,
                inclusions: revision.inclusions,
                exclusions: revision.exclusions,
                notes: revision.notes,
                costBreakdown: revision.costBreakdown,
                validUntil: revision.validUntil,
                termsAndConditions: revision.termsAndConditions,
                status: revision.status,
            },
        }));

        return NextResponse.json({ revisions: formattedRevisions });
    } catch (error) {
        console.error('Error fetching quote revisions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
