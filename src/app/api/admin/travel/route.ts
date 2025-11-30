import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

// GET all travel plans (for admin dashboard)
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');
        const caseId = searchParams.get('caseId');

        const where: any = {};
        if (caseId) {
            where.caseId = caseId;
        }

        const travelPlans = await prisma.travelPlan.findMany({
            where,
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
                        assignedTo: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                requests: {
                    where: status ? { status } : undefined,
                    orderBy: { createdAt: 'desc' },
                },
            },
            orderBy: { updatedAt: 'desc' },
        });

        // Parse JSON fields
        const parsedPlans = travelPlans.map((plan) => ({
            ...plan,
            visaChecklist: plan.visaChecklist ? JSON.parse(plan.visaChecklist) : [],
            travelDocuments: plan.travelDocuments ? JSON.parse(plan.travelDocuments) : [],
            emergencyContacts: plan.emergencyContacts ? JSON.parse(plan.emergencyContacts) : [],
            insuranceOptions: plan.insuranceOptions ? JSON.parse(plan.insuranceOptions) : [],
            itinerary: plan.itinerary ? JSON.parse(plan.itinerary) : [],
            localGuideInfo: plan.localGuideInfo ? JSON.parse(plan.localGuideInfo) : {},
        }));

        return NextResponse.json({ travelPlans: parsedPlans });
    } catch (error) {
        console.error('Error fetching travel plans:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

