import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';

// GET all document requests for patient's cases
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const caseId = searchParams.get('caseId');
        const status = searchParams.get('status');

        // Get all cases for this patient
        const patientCases = await prisma.case.findMany({
            where: { patientId: session.user.id },
            select: { id: true },
        });

        const caseIds = patientCases.map(c => c.id);

        const where: any = {
            caseId: { in: caseIds },
            // Show requests made BY patient OR requests made FOR patient (by hospital/admin)
            OR: [
                { requestedBy: session.user.id }, // Requests made by patient
                { requestedFrom: session.user.id }, // Requests from hospital/admin for patient
            ],
        };

        if (caseId) {
            where.caseId = caseId;
        }

        if (status) {
            where.status = status;
        }

        const requests = await prisma.documentRequest.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        destinationCity: true,
                    },
                },
                fulfilledDocument: {
                    select: {
                        id: true,
                        name: true,
                        url: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Enrich with requester info
        const enrichedRequests = await Promise.all(
            requests.map(async (req) => {
                const requester = req.requestedBy 
                    ? await prisma.user.findUnique({
                        where: { id: req.requestedBy },
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true,
                        },
                    })
                    : null;

                return {
                    ...req,
                    requestedByUser: requester,
                    isRequestedByPatient: req.requestedBy === session.user.id,
                };
            })
        );

        return NextResponse.json({ requests: enrichedRequests });
    } catch (error) {
        console.error('Error fetching document requests:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST create a new document request
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { caseId, documentType, description, priority = 'NORMAL' } = body;

        if (!caseId || !documentType) {
            return NextResponse.json(
                { error: 'Case ID and document type are required' },
                { status: 400 }
            );
        }

        // Verify case ownership
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Create document request
        const request = await prisma.documentRequest.create({
            data: {
                caseId,
                requestedBy: session.user.id,
                documentType,
                description,
                priority,
                status: 'PENDING',
            },
            include: {
                case: {
                    select: {
                        treatmentType: true,
                    },
                },
            },
        });

        // Log in case history
        await prisma.caseHistory.create({
            data: {
                caseId,
                action: 'DOCUMENT_REQUESTED',
                details: `Document request: ${documentType}${description ? ` - ${description}` : ''}`,
                performedBy: session.user.id,
            },
        });

        // Notify assigned staff
        if (caseRecord.assignedTo?.email) {
            try {
                await sendEmail(
                    caseRecord.assignedTo.email,
                    `Document Request: ${documentType}`,
                    `
                        <h2>New Document Request</h2>
                        <p>Hello ${caseRecord.assignedTo.name || 'Team'},</p>
                        <p>${caseRecord.patient.user?.name || 'Patient'} has requested a document for case ${caseId.slice(0, 8)}.</p>
                        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <p><strong>Document Type:</strong> ${documentType}</p>
                            <p><strong>Priority:</strong> ${priority}</p>
                            ${description ? `<p><strong>Description:</strong> ${description}</p>` : ''}
                            <p><strong>Case:</strong> ${caseRecord.treatmentType || 'Treatment'}</p>
                        </div>
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${caseId}">View Case</a></p>
                        <p>— AstraVeda Global Care Care Platform</p>
                    `
                );
            } catch (emailError) {
                console.error('Error sending document request email:', emailError);
            }
        }

        // Create notification for assigned staff
        if (caseRecord.assignedTo?.id) {
            try {
                await createNotification({
                    userId: caseRecord.assignedTo.id,
                    type: 'DOCUMENT',
                    title: `Document Request: ${documentType}`,
                    message: `${caseRecord.patient.user?.name || 'Patient'} requested ${documentType}`,
                    link: `/admin/cases/${caseId}`,
                    metadata: {
                        requestId: request.id,
                        caseId,
                        documentType,
                    },
                });
            } catch (notifError) {
                console.error('Error creating notification:', notifError);
            }
        }

        return NextResponse.json({ request }, { status: 201 });
    } catch (error) {
        console.error('Error creating document request:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

