import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { ensureCaseAccess, requireHospitalSession } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

const ALLOWED_STATUSES = ['DRAFT', 'SUBMITTED', 'REVISION_REQUESTED', 'APPROVED'];

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }
        const { hospitalId } = hospitalContext;
        const { id: caseId } = await params;

        await ensureCaseAccess(caseId, hospitalId);

        const quotes = await prisma.quote.findMany({
            where: { caseId, hospitalId },
            orderBy: { updatedAt: 'desc' },
        });

        return NextResponse.json({ quotes });
    } catch (error) {
        console.error('Error fetching hospital quotes', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId, membership } = hospitalContext;
        const { id: caseId } = await params;
        const body = await request.json();
        const {
            quoteId,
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
            status = 'DRAFT',
        } = body;

        if (!procedureName || costMin === undefined || costMax === undefined) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        if (!ALLOWED_STATUSES.includes(status)) {
            return NextResponse.json({ error: 'Unsupported status' }, { status: 400 });
        }

        const numericCostMin = parseFloat(costMin);
        const numericCostMax = parseFloat(costMax);

        if (Number.isNaN(numericCostMin) || Number.isNaN(numericCostMax)) {
            return NextResponse.json({ error: 'Invalid cost values' }, { status: 400 });
        }

        await ensureCaseAccess(caseId, hospitalId);

        let quote;
        const moderationStatus = status === 'SUBMITTED' ? 'SUBMITTED' : 'PENDING';

        if (quoteId) {
            const existingQuote = await prisma.quote.findUnique({ where: { id: quoteId } });
            if (!existingQuote || existingQuote.hospitalId !== hospitalId) {
                return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
            }
            quote = await prisma.quote.update({
                where: { id: quoteId },
                data: {
                    procedureName,
                    costMin: numericCostMin,
                    costMax: numericCostMax,
                    currency,
                    hospitalStayDays: hospitalStayDays ? parseInt(hospitalStayDays, 10) : null,
                    totalStayDays: totalStayDays ? parseInt(totalStayDays, 10) : null,
                    roomType,
                    inclusions,
                    exclusions,
                    notes,
                    costBreakdown: costBreakdown ? JSON.stringify(costBreakdown) : null,
                    validUntil: validUntil ? new Date(validUntil) : null,
                    termsAndConditions,
                    status,
                    moderationStatus,
                },
            });
        } else {
            quote = await prisma.quote.create({
                data: {
                    caseId,
                    hospitalId,
                    procedureName,
                    costMin: numericCostMin,
                    costMax: numericCostMax,
                    currency,
                    hospitalStayDays: hospitalStayDays ? parseInt(hospitalStayDays, 10) : null,
                    totalStayDays: totalStayDays ? parseInt(totalStayDays, 10) : null,
                    roomType,
                    inclusions,
                    exclusions,
                    notes,
                    costBreakdown: costBreakdown ? JSON.stringify(costBreakdown) : null,
                    validUntil: validUntil ? new Date(validUntil) : null,
                    termsAndConditions,
                    status,
                    moderationStatus,
                },
            });
        }

        await logCaseHistory(
            caseId,
            status === 'SUBMITTED' ? 'QUOTE_SUBMITTED' : 'QUOTE_SAVED',
            `${membership.hospital.name} ${status === 'SUBMITTED' ? 'submitted' : 'updated'} a quote`,
            membership.hospital.name
        );

        // Notify patient when quote is submitted (approved by admin)
        if (status === 'SUBMITTED') {
            try {
                const caseData = await prisma.case.findUnique({
                    where: { id: caseId },
                    select: { patientId: true, treatmentType: true },
                });

                if (caseData?.patientId) {
                    await createNotification({
                        userId: caseData.patientId,
                        type: 'QUOTE',
                        title: '💰 New Quote Available',
                        message: `A new quote for ${caseData.treatmentType || 'your treatment'} has been shared with you. Review and compare options in your dashboard.`,
                        link: `/patient/cases/${caseId}`,
                        priority: 'HIGH',
                        category: 'QUOTE_UPDATE',
                        metadata: {
                            quoteId: quote.id,
                            caseId,
                            hospitalId,
                            action: 'shared',
                        },
                    });
                }
            } catch (notifError) {
                console.error('Error creating quote notification:', notifError);
            }
        }

        return NextResponse.json({ quote });
    } catch (error) {
        console.error('Error upserting hospital quote', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
