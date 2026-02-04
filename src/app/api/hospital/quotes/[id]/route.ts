import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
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
                                id: true,
                                name: true,
                                email: true,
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
                                id: true,
                                name: true,
                                email: true,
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
            costBreakdown: existingQuote.costBreakdown,
            validUntil: existingQuote.validUntil,
            termsAndConditions: existingQuote.termsAndConditions,
            status: existingQuote.status,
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

        // Get the next version number
        /*
        const latestRevision = await prisma.quoteRevision.findFirst({
            where: { quoteId },
            orderBy: { versionNumber: 'desc' },
            select: { versionNumber: true },
        });
        const nextVersionNumber = (latestRevision?.versionNumber || 0) + 1;
        */

        // Calculate what changed
        const changes: Record<string, { oldValue: any; newValue: any }> = {};
        const newValues = {
            procedureName: updateData.procedureName,
            costMin: updateData.costMin,
            costMax: updateData.costMax,
            currency: updateData.currency,
            hospitalStayDays: updateData.hospitalStayDays,
            totalStayDays: updateData.totalStayDays,
            roomType: updateData.roomType,
            inclusions: updateData.inclusions,
            exclusions: updateData.exclusions,
            notes: updateData.notes,
            costBreakdown: updateData.costBreakdown,
            validUntil: updateData.validUntil,
            termsAndConditions: updateData.termsAndConditions,
            status: updateData.status || existingQuote.status,
        };

        // Compare old and new values to track changes
        Object.keys(newValues).forEach((key) => {
            const oldVal = oldValues[key as keyof typeof oldValues];
            const newVal = newValues[key as keyof typeof newValues];
            if (oldVal !== newVal && (oldVal !== null || newVal !== null)) {
                changes[key] = { oldValue: oldVal, newValue: newVal };
            }
        });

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
                                id: true,
                                name: true,
                                email: true,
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

        // Create revision record
        /*
        await prisma.quoteRevision.create({
            data: {
                quoteId,
                versionNumber: nextVersionNumber,
                changedBy: session.user.id,
                changedByRole: 'HOSPITAL',
                changeReason: body.changeReason || 'Quote updated',
                procedureName: updatedQuote.procedureName,
                costMin: updatedQuote.costMin,
                costMax: updatedQuote.costMax,
                currency: updatedQuote.currency,
                hospitalStayDays: updatedQuote.hospitalStayDays,
                totalStayDays: updatedQuote.totalStayDays,
                roomType: updatedQuote.roomType,
                inclusions: updatedQuote.inclusions,
                exclusions: updatedQuote.exclusions,
                notes: updatedQuote.notes,
                costBreakdown: updatedQuote.costBreakdown,
                validUntil: updatedQuote.validUntil,
                termsAndConditions: updatedQuote.termsAndConditions,
                status: updatedQuote.status,
                changes: Object.keys(changes).length > 0 ? JSON.stringify(changes) : null,
            },
        });
        */

        // Log revision in case history
        const changeDescription: string[] = [];
        if (oldValues.procedureName !== updatedQuote.procedureName) {
            changeDescription.push(`Procedure: ${oldValues.procedureName} → ${updatedQuote.procedureName}`);
        }
        if (oldValues.costMin !== updatedQuote.costMin || oldValues.costMax !== updatedQuote.costMax) {
            changeDescription.push(`Cost: ${oldValues.currency} ${oldValues.costMin}-${oldValues.costMax} → ${updatedQuote.currency} ${updatedQuote.costMin}-${updatedQuote.costMax}`);
        }
        if (oldValues.hospitalStayDays !== updatedQuote.hospitalStayDays) {
            changeDescription.push(`Hospital Stay: ${oldValues.hospitalStayDays || 'N/A'} → ${updatedQuote.hospitalStayDays || 'N/A'} days`);
        }

        await logCaseHistory(
            existingQuote.caseId,
            'QUOTE_REVISED',
            `Quote revised by ${hospitalUser.hospital.name}${changeDescription.length > 0 ? `: ${changeDescription.join(', ')}` : ''}`,
            session.user.email || session.user.id
        );

        // Notify patient if quote was updated (whether it was PENDING or SUBMITTED)
        if ((existingQuote.status === 'PENDING' || existingQuote.status === 'SUBMITTED') && existingQuote.case.patient?.id) {
            try {
                await createNotification({
                    userId: existingQuote.case.patient.id,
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

