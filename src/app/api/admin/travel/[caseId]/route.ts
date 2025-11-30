import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';

// GET travel plan for a specific case
export async function GET(
    req: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;

        let travelPlan = await prisma.travelPlan.findUnique({
            where: { caseId },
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
                                        phone: true,
                                    },
                                },
                            },
                        },
                    },
                },
                requests: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!travelPlan) {
            // Create default travel plan if it doesn't exist
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                select: { destinationCity: true },
            });

            travelPlan = await prisma.travelPlan.create({
                data: {
                    caseId,
                },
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
                                            phone: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                requests: true,
            });
        }

        // Parse JSON fields
        const parsedPlan = {
            ...travelPlan,
            visaChecklist: travelPlan.visaChecklist ? JSON.parse(travelPlan.visaChecklist) : [],
            travelDocuments: travelPlan.travelDocuments ? JSON.parse(travelPlan.travelDocuments) : [],
            emergencyContacts: travelPlan.emergencyContacts ? JSON.parse(travelPlan.emergencyContacts) : [],
            insuranceOptions: travelPlan.insuranceOptions ? JSON.parse(travelPlan.insuranceOptions) : [],
            itinerary: travelPlan.itinerary ? JSON.parse(travelPlan.itinerary) : [],
            localGuideInfo: travelPlan.localGuideInfo ? JSON.parse(travelPlan.localGuideInfo) : {},
        };

        return NextResponse.json({ travelPlan: parsedPlan });
    } catch (error) {
        console.error('Error fetching travel plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT update travel plan (admin can update all fields)
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;
        const body = await req.json();
        const { updates } = body;

        if (!updates) {
            return NextResponse.json({ error: 'Updates required' }, { status: 400 });
        }

        // Ensure travel plan exists
        let travelPlan = await prisma.travelPlan.findUnique({
            where: { caseId },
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
        });

        if (!travelPlan) {
            travelPlan = await prisma.travelPlan.create({
                data: { caseId },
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
            });
        }

        // Prepare update data
        const data: Record<string, any> = {};
        const jsonFields = [
            'visaChecklist',
            'travelDocuments',
            'emergencyContacts',
            'insuranceOptions',
            'itinerary',
            'localGuideInfo',
        ];

        Object.entries(updates).forEach(([key, value]) => {
            if (jsonFields.includes(key)) {
                data[key] = JSON.stringify(value);
            } else {
                data[key] = value;
            }
        });

        // Update travel plan
        const updatedPlan = await prisma.travelPlan.update({
            where: { caseId },
            data,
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
                requests: true,
            },
        });

        // Notify patient of significant updates
        const significantUpdates = ['visaStatus', 'flightStatus', 'hotelStatus', 'airportPickupStatus'];
        const hasSignificantUpdate = Object.keys(updates).some((key) =>
            significantUpdates.includes(key)
        );

        if (hasSignificantUpdate && travelPlan.case.patient.user?.email) {
            try {
                await sendEmail(
                    travelPlan.case.patient.user.email,
                    'Travel Plan Updated',
                    `
                        <h2>Travel Plan Update</h2>
                        <p>Dear ${travelPlan.case.patient.user.name || 'Patient'},</p>
                        <p>Your travel plan has been updated. Please review the changes in your patient portal.</p>
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/travel?caseId=${caseId}">View Travel Plan</a></p>
                        <p>— AstraVeda Care Team</p>
                    `
                );
            } catch (emailError) {
                console.error('Error sending travel update email:', emailError);
            }
        }

        // Parse JSON fields for response
        const parsedPlan = {
            ...updatedPlan,
            visaChecklist: updatedPlan.visaChecklist ? JSON.parse(updatedPlan.visaChecklist) : [],
            travelDocuments: updatedPlan.travelDocuments ? JSON.parse(updatedPlan.travelDocuments) : [],
            emergencyContacts: updatedPlan.emergencyContacts ? JSON.parse(updatedPlan.emergencyContacts) : [],
            insuranceOptions: updatedPlan.insuranceOptions ? JSON.parse(updatedPlan.insuranceOptions) : [],
            itinerary: updatedPlan.itinerary ? JSON.parse(updatedPlan.itinerary) : [],
            localGuideInfo: updatedPlan.localGuideInfo ? JSON.parse(updatedPlan.localGuideInfo) : {},
        };

        return NextResponse.json({ travelPlan: parsedPlan });
    } catch (error) {
        console.error('Error updating travel plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

