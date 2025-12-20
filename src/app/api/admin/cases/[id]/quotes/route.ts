import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { createNotification } from '@/lib/notificationService';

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
                status: 'APPROVED', // Admin-created quotes are automatically approved
                moderationStatus: 'APPROVED',
            },
            include: {
                hospital: {
                    select: { name: true }
                },
                case: {
                    select: {
                        patientId: true,
                        treatmentType: true,
                    },
                },
            }
        });

        // Notify patient about new quote
        try {
            if (quote.case?.patientId) {
                await createNotification({
                    userId: quote.case.patientId,
                    type: 'QUOTE',
                    title: '💰 New Quote Available',
                    message: `A new quote for ${quote.procedureName}${quote.hospital?.name ? ` from ${quote.hospital.name}` : ''} has been shared with you. ${quote.isRecommended ? '⭐ This quote is recommended by our team.' : ''}`,
                    link: `/patient/cases/${caseId}`,
                    priority: 'HIGH',
                    category: 'QUOTE_UPDATE',
                    metadata: {
                        quoteId: quote.id,
                        caseId,
                        hospitalId,
                        action: 'shared',
                        isRecommended: quote.isRecommended,
                    },
                });
            }
        } catch (notifError) {
            console.error('Error creating quote notification:', notifError);
        }

        return NextResponse.json({ quote });
    } catch (error) {
        console.error('Error creating quote:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
