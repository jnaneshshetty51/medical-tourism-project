import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId, type, details } = await request.json();

        if (!caseId || !type) {
            return NextResponse.json(
                { error: 'caseId and type are required' },
                { status: 400 }
            );
        }

        const caseRecord = await prisma.case.findFirst({
            where: {
                id: caseId,
                patientId: session.user.id,
            },
            include: {
                travelPlan: true,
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

        let travelPlan = caseRecord.travelPlan;
        if (!travelPlan) {
            travelPlan = await prisma.travelPlan.create({
                data: {
                    caseId,
                },
            });
        }

        const requestRecord = await prisma.travelRequest.create({
            data: {
                travelPlanId: travelPlan.id,
                type,
                details,
            },
        });

        await logCaseHistory(
            caseId,
            'TRAVEL_REQUEST_CREATED',
            `Travel assistance requested: ${type}${details ? ` - ${details}` : ''}`,
            session.user.id
        );

        // Send email notification to assigned staff
        if (caseRecord.assignedTo?.email) {
            try {
                await sendEmail(
                    caseRecord.assignedTo.email,
                    `Travel Assistance Request: ${type}`,
                    `
                        <h2>New Travel Assistance Request</h2>
                        <p>Hello ${caseRecord.assignedTo.name || 'Team'},</p>
                        <p>${caseRecord.patient.user?.name || 'Patient'} has requested travel assistance for case ${caseId.slice(0, 8)}.</p>
                        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <p><strong>Request Type:</strong> ${type}</p>
                            ${details ? `<p><strong>Details:</strong> ${details}</p>` : ''}
                            <p><strong>Case:</strong> ${caseRecord.treatmentType || 'Treatment'} - ${caseRecord.destinationCity || 'Destination'}</p>
                        </div>
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${caseId}">View Case</a></p>
                        <p>— AstraVeda Global Care Care Platform</p>
                    `
                );
            } catch (emailError) {
                console.error('Error sending travel request email:', emailError);
            }
        }

        // Create in-app notification for assigned staff
        if (caseRecord.assignedTo?.id) {
            try {
                await createNotification({
                    userId: caseRecord.assignedTo.id,
                    type: 'TRAVEL',
                    title: `Travel Request: ${type}`,
                    message: `${caseRecord.patient.user?.name || 'Patient'} requested ${type} assistance`,
                    link: `/admin/cases/${caseId}`,
                    metadata: {
                        requestId: requestRecord.id,
                        caseId,
                        type,
                    },
                });
            } catch (notifError) {
                console.error('Error creating travel request notification:', notifError);
            }
        }

        return NextResponse.json({ request: requestRecord }, { status: 201 });
    } catch (error) {
        console.error('Error creating travel request:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

