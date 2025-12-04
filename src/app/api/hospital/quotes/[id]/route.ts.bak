import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';
import { createNotification } from '@/lib/notificationService';

/**
 * GET - Fetch a specific quote
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: quoteId } = await params;

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const quote = await prisma.quote.findUnique({
            where: { id: quoteId },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
                hospital: {
                    select: {
                        name: true,
                    },
                },
            },
        });

        if (!quote) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        // Verify hospital owns this quote
        if (quote.hospitalId !== hospitalUser.hospitalId) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }

        return NextResponse.json({ quote });
    } catch (error) {
        console.error('Error fetching quote:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * PUT - Update a quote (only if status is PENDING)
 */
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: quoteId } = await params;
        const body = await request.json();

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        // Fetch existing quote
        const existingQuote = await prisma.quote.findUnique({
            where: { id: quoteId },
            include: {
                case: {
                    select: {
                        id: true,
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!existingQuote) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        // Verify hospital owns this quote
        if (existingQuote.hospitalId !== hospitalUser.hospitalId) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }

        // Allow revisions for SUBMITTED quotes, but not for ACCEPTED or REJECTED
        // If quote is SUBMITTED, we'll update it and reset status to PENDING for review
        const allowRevision = existingQuote.status === 'PENDING' || existingQuote.status === 'SUBMITTED';
        
        if (!allowRevision && (existingQuote.status === 'ACCEPTED' || existingQuote.status === 'REJECTED')) {
            return NextResponse.json(
                { error: 'Cannot update quote that has been accepted or rejected by patient. Please create a new quote instead.' },
                { status: 400 }
            );
        }

        // Store old values for revision history
        const oldValues = {
            procedureName: existingQuote.procedureName,
            costMin: existingQuote.costMin,
            costMax: existingQuote.costMax,
            currency: existingQuote.currency,
            hospitalStayDays: existingQuote.hospitalStayDays,
            totalStayDays: existingQuote.totalStayDays,
            roomType: existingQuote.roomType,
            inclusions: existingQuote.inclusions,
            exclusions: existingQuote.exclusions,
            notes: existingQuote.notes,
        };

        // Extract update fields
        const {
            procedureName,
            costMin,
            costMax,
            currency = 'USD',
            hospitalStayDays,
            totalStayDays,
            roomType,
            inclusions,
            exclusions,
            notes,
            costBreakdown,
            validUntil,
            termsAndConditions,
        } = body;

        // Validate required fields
        if (procedureName === undefined || costMin === undefined || costMax === undefined) {
            return NextResponse.json(
                { error: 'Missing required fields: procedureName, costMin, costMax' },
                { status: 400 }
            );
        }

        // Update quote
        // If quote was SUBMITTED, reset status to PENDING for patient review
        const updateData: any = {
            procedureName: procedureName !== undefined ? procedureName : existingQuote.procedureName,
            costMin: costMin !== undefined ? parseFloat(costMin) : existingQuote.costMin,
            costMax: costMax !== undefined ? parseFloat(costMax) : existingQuote.costMax,
            currency: currency || existingQuote.currency,
            hospitalStayDays: hospitalStayDays !== undefined ? (hospitalStayDays ? parseInt(hospitalStayDays) : null) : existingQuote.hospitalStayDays,
            totalStayDays: totalStayDays !== undefined ? (totalStayDays ? parseInt(totalStayDays) : null) : existingQuote.totalStayDays,
            roomType: roomType !== undefined ? roomType : existingQuote.roomType,
            inclusions: inclusions !== undefined ? (typeof inclusions === 'string' ? inclusions : JSON.stringify(inclusions)) : existingQuote.inclusions,
            exclusions: exclusions !== undefined ? (typeof exclusions === 'string' ? exclusions : JSON.stringify(exclusions)) : existingQuote.exclusions,
            notes: notes !== undefined ? notes : existingQuote.notes,
            costBreakdown: costBreakdown !== undefined ? (typeof costBreakdown === 'string' ? costBreakdown : JSON.stringify(costBreakdown)) : existingQuote.costBreakdown,
            validUntil: validUntil !== undefined ? (validUntil ? new Date(validUntil) : null) : existingQuote.validUntil,
            termsAndConditions: termsAndConditions !== undefined ? termsAndConditions : existingQuote.termsAndConditions,
            // Reset revision request if updating
            revisionRequested: false,
            revisionRequestReason: null,
        };

        // If quote was SUBMITTED, reset to PENDING so patient can review the revision
        if (existingQuote.status === 'SUBMITTED') {
            updateData.status = 'PENDING';
        }

        const updatedQuote = await prisma.quote.update({
            where: { id: quoteId },
            data: updateData,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
                hospital: {
                    select: {
                        name: true,
                    },
                },
            },
        });

        // Log revision in case history
        const changes: string[] = [];
        if (oldValues.procedureName !== updatedQuote.procedureName) {
            changes.push(`Procedure: ${oldValues.procedureName} → ${updatedQuote.procedureName}`);
        }
        if (oldValues.costMin !== updatedQuote.costMin || oldValues.costMax !== updatedQuote.costMax) {
            changes.push(`Cost: ${oldValues.currency} ${oldValues.costMin}-${oldValues.costMax} → ${updatedQuote.currency} ${updatedQuote.costMin}-${updatedQuote.costMax}`);
        }
        if (oldValues.hospitalStayDays !== updatedQuote.hospitalStayDays) {
            changes.push(`Hospital Stay: ${oldValues.hospitalStayDays || 'N/A'} → ${updatedQuote.hospitalStayDays || 'N/A'} days`);
        }

        await logCaseHistory(
            existingQuote.caseId,
            'QUOTE_REVISED',
            `Quote revised by ${hospitalUser.hospital.name}${changes.length > 0 ? `: ${changes.join(', ')}` : ''}`,
            session.user.email || session.user.id
        );

        // Notify patient if quote was updated (whether it was PENDING or SUBMITTED)
        if ((existingQuote.status === 'PENDING' || existingQuote.status === 'SUBMITTED') && existingQuote.case.patient?.user?.id) {
            try {
                await createNotification({
                    userId: existingQuote.case.patient.user.id,
                    type: 'QUOTE',
                    title: 'Quote Updated',
                    message: `${hospitalUser.hospital.name} has updated the quote for ${updatedQuote.procedureName}`,
                    link: `/patient/cases/${existingQuote.caseId}`,
                    metadata: {
                        quoteId: updatedQuote.id,
                        caseId: existingQuote.caseId,
                        hospitalName: hospitalUser.hospital.name,
                    },
                });
            } catch (notifError) {
                console.error('Error sending notification:', notifError);
            }
        }

        return NextResponse.json({ quote: updatedQuote });
    } catch (error) {
        console.error('Error updating quote:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

