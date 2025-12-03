import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';

// PUT update travel request status (fulfill, update, etc.)
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await req.json();
        const { status, resolutionNotes } = body;

        const request = await prisma.travelRequest.findUnique({
            where: { id },
            include: {
                travelPlan: {
                    include: {
                        case: {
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
                            },
                        },
                    },
                },
            },
        });

        if (!request) {
            return NextResponse.json({ error: 'Travel request not found' }, { status: 404 });
        }

        const updatedRequest = await prisma.travelRequest.update({
            where: { id },
            data: {
                status: status || request.status,
                resolutionNotes: resolutionNotes || request.resolutionNotes,
            },
            include: {
                travelPlan: {
                    include: {
                        case: {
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
                            },
                        },
                    },
                },
            },
        });

        // Notify patient if request is resolved
        if (status === 'RESOLVED' && request.travelPlan.case.patient.user?.email) {
            try {
                await sendEmail(
                    request.travelPlan.case.patient.user.email,
                    `Travel Request ${status}: ${request.type}`,
                    `
                        <h2>Travel Request Update</h2>
                        <p>Dear ${request.travelPlan.case.patient.user.name || 'Patient'},</p>
                        <p>Your travel request has been ${status.toLowerCase()}.</p>
                        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <p><strong>Request Type:</strong> ${request.type}</p>
                            <p><strong>Status:</strong> ${status}</p>
                            ${resolutionNotes ? `<p><strong>Notes:</strong> ${resolutionNotes}</p>` : ''}
                        </div>
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/travel?caseId=${request.travelPlan.caseId}">View Travel Plan</a></p>
                        <p>— AstraVeda Global Care Care Team</p>
                    `
                );
            } catch (emailError) {
                console.error('Error sending travel request update email:', emailError);
            }

            // Create in-app notification
            if (request.travelPlan.case.patient.user.id) {
                try {
                    await createNotification({
                        userId: request.travelPlan.case.patient.user.id,
                        type: 'TRAVEL',
                        title: `Travel Request ${status}: ${request.type}`,
                        message: resolutionNotes || `Your ${request.type} request has been ${status.toLowerCase()}`,
                        link: `/patient/travel?caseId=${request.travelPlan.caseId}`,
                        metadata: {
                            requestId: id,
                            caseId: request.travelPlan.caseId,
                            type: request.type,
                        },
                    });
                } catch (notifError) {
                    console.error('Error creating notification:', notifError);
                }
            }
        }

        return NextResponse.json({ request: updatedRequest });
    } catch (error) {
        console.error('Error updating travel request:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

