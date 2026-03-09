import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/patient/travel
 * Get travel plans for the patient
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const caseId = searchParams.get('caseId');

        const patientProfile = await prisma.patient.findFirst({
            where: { userId: session.user.id },
            select: { id: true },
        });

        if (!patientProfile) {
            return NextResponse.json({ travelPlans: [] });
        }

        const where: any = { patientId: patientProfile.id };
        if (caseId) where.caseId = caseId;

        const travelPlans = await prisma.travelPlan.findMany({
            where,
            include: {
                case: {
                    select: { id: true, referenceNumber: true, treatmentType: true, destinationCity: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ travelPlans });
    } catch (error) {
        console.error('Error fetching travel plans:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * POST /api/patient/travel
 * Create or update a travel plan
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            caseId,
            departureCity,
            arrivalCity,
            departureDate,
            returnDate,
            flightDetails,
            hotelDetails,
            visaRequired,
            visaStatus,
            specialRequirements,
        } = body;

        if (!caseId) {
            return NextResponse.json({ error: 'caseId is required' }, { status: 400 });
        }

        // Verify case belongs to patient
        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
        });
        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const patientProfile = await prisma.patient.findFirst({
            where: { userId: session.user.id },
            select: { id: true },
        });
        if (!patientProfile) {
            return NextResponse.json({ error: 'Patient profile not found' }, { status: 404 });
        }

        // Upsert travel plan for this case
        const existing = await prisma.travelPlan.findFirst({
            where: { caseId, patientId: patientProfile.id },
        });

        const data = {
            departureCity,
            arrivalCity,
            departureDate: departureDate ? new Date(departureDate) : undefined,
            returnDate: returnDate ? new Date(returnDate) : undefined,
            flightDetails: flightDetails ? JSON.stringify(flightDetails) : undefined,
            hotelDetails: hotelDetails ? JSON.stringify(hotelDetails) : undefined,
            visaRequired: visaRequired ?? false,
            visaStatus,
            specialRequirements,
        };

        let travelPlan;
        if (existing) {
            travelPlan = await prisma.travelPlan.update({
                where: { id: existing.id },
                data,
            });
        } else {
            travelPlan = await prisma.travelPlan.create({
                data: {
                    caseId,
                    patientId: patientProfile.id,
                    ...data,
                },
            });
        }

        return NextResponse.json({ travelPlan });
    } catch (error) {
        console.error('Error creating travel plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
