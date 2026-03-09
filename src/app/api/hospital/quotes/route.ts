import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';
import { quoteSentEmail } from '@/lib/email-templates';
import { sendQuoteReceivedSMS } from '@/lib/sms-templates';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');
        const caseId = searchParams.get('caseId');

        const where: any = {
            hospitalId: hospitalUser.hospitalId,
        };

        if (status) {
            where.status = status;
        }

        if (caseId) {
            where.caseId = caseId;
        }

        const quotes = await prisma.quote.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        destinationCity: true,
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                id: true,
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
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ quotes });
    } catch (error) {
        console.error('Error fetching hospital quotes:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const body = await req.json();
        const {
            caseId,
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
        if (!caseId || !procedureName || costMin === undefined || costMax === undefined) {
            return NextResponse.json(
                { error: 'Missing required fields: caseId, procedureName, costMin, costMax' },
                { status: 400 }
            );
        }

        // Verify hospital has access to this case
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
        });

        if (!assignment) {
            return NextResponse.json({ error: 'Case not found or access denied' }, { status: 404 });
        }

        // Create quote
        const quote = await prisma.quote.create({
            data: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
                procedureName,
                costMin: parseFloat(costMin),
                costMax: parseFloat(costMax),
                currency,
                hospitalStayDays: hospitalStayDays ? parseInt(hospitalStayDays) : null,
                totalStayDays: totalStayDays ? parseInt(totalStayDays) : null,
                roomType,
                inclusions: inclusions ? (typeof inclusions === 'string' ? inclusions : JSON.stringify(inclusions)) : null,
                exclusions: exclusions ? (typeof exclusions === 'string' ? exclusions : JSON.stringify(exclusions)) : null,
                notes,
                costBreakdown: costBreakdown ? (typeof costBreakdown === 'string' ? costBreakdown : JSON.stringify(costBreakdown)) : null,
                validUntil: validUntil ? new Date(validUntil) : null,
                termsAndConditions,
                status: 'PENDING',
            },
            include: {
                case: {
                    select: {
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

        // Update assignment status to SUBMITTED
        await prisma.caseHospitalAssignment.update({
            where: { id: assignment.id },
            data: { status: 'SUBMITTED' },
        });

        // Create initial revision record (version 1)
        await prisma.quoteRevision.create({
            data: {
                quoteId: quote.id,
                versionNumber: 1,
                changedBy: session.user.id,
                changedByRole: 'HOSPITAL',
                changeReason: 'Initial quote creation',
                procedureName: quote.procedureName,
                costMin: quote.costMin,
                costMax: quote.costMax,
                currency: quote.currency,
                hospitalStayDays: quote.hospitalStayDays,
                totalStayDays: quote.totalStayDays,
                roomType: quote.roomType,
                inclusions: quote.inclusions,
                exclusions: quote.exclusions,
                notes: quote.notes,
                costBreakdown: quote.costBreakdown,
                validUntil: quote.validUntil,
                termsAndConditions: quote.termsAndConditions,
                status: quote.status,
                changes: null, // No changes for initial creation
            },
        });

        // Create case history entry
        await prisma.caseHistory.create({
            data: {
                caseId,
                action: 'QUOTE_SUBMITTED',
                details: `Hospital submitted quote for ${procedureName}`,
                performedBy: session.user.id,
            },
        });

        // Send notification to patient
        try {
            const { createNotification } = await import('@/lib/notificationService');
            if (quote.case.patient?.id) {
                await createNotification({
                    userId: quote.case.patient.id,
                    type: 'QUOTE',
                    title: 'New Quote Received',
                    message: `You have received a new quote for ${procedureName}`,
                    link: `/patient/cases/${caseId}`,
                    metadata: {
                        quoteId: quote.id,
                        caseId,
                        hospitalName: hospitalUser.hospital.name,
                    },
                });
            }
        } catch (notifError) {
            console.error('Error sending notification:', notifError);
        }

        // Send email + SMS to patient notifying them of the new quote
        if (quote.case.patient?.email) {
            const dashboardUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/cases/${caseId}`;
            const validUntilStr = validUntil
                ? new Date(validUntil).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                : 'Please check the portal';
            try {
                const tpl = quoteSentEmail({
                    patientName: quote.case.patient.name || 'Patient',
                    hospitalName: hospitalUser.hospital.name,
                    treatmentType: procedureName,
                    totalAmount: parseFloat(costMax),
                    currency,
                    validUntil: validUntilStr,
                    quoteUrl: dashboardUrl,
                });
                await sendEmail(quote.case.patient.email, tpl.subject, tpl.html);
            } catch (emailErr) {
                console.error('Error sending quote email:', emailErr);
            }
        }

        return NextResponse.json({ quote }, { status: 201 });
    } catch (error) {
        console.error('Error creating hospital quote:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

