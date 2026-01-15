import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

function getDefaultChecklist() {
    return [
        { id: 'passport', label: 'Passport valid for 6+ months', status: 'PENDING', required: true },
        { id: 'medical-visa', label: 'Medical Visa Application', status: 'PENDING', required: true },
        { id: 'invitation-letter', label: 'Hospital Invitation Letter', status: 'PENDING', required: true },
        { id: 'financial-proof', label: 'Proof of Funds', status: 'PENDING', required: false },
    ];
}

function getDefaultTravelDocuments() {
    return [
        { id: 'visa', title: 'Medical Visa Approval', status: 'PENDING', description: 'Issued by Indian Embassy/Consulate' },
        { id: 'passport', title: 'Passport Copy', status: 'PENDING', description: 'All traveler passport copies' },
        { id: 'medical-records', title: 'Medical Records', status: 'PENDING', description: 'Recent reports and doctor notes' },
        { id: 'insurance', title: 'Travel Insurance Proof', status: 'PENDING', description: 'Mandatory for treatment coverage' },
    ];
}

function getDefaultEmergencyContacts() {
    return [
        { name: 'AstraVeda Global Care 24/7 Care Desk', phone: '+91 8660025993', type: 'Support' },
        { name: 'International Patient Coordinator', phone: '+91 8660025993', type: 'Coordinator' },
        { name: 'Local Emergency (India)', phone: '112', type: 'Emergency' },
    ];
}

function getDefaultInsuranceOptions() {
    return [
        { provider: 'Allianz Care', plan: 'Global Medical Comprehensive', coverage: '$500,000', premium: '$120', notes: 'Covers medical complications & travel delays' },
        { provider: 'IMG Global', plan: 'Medical Tourism Plus', coverage: '$250,000', premium: '$95', notes: 'Includes medical evacuation & cancellations' },
        { provider: 'TrawellTag', plan: 'India Medical Elite', coverage: '$150,000', premium: '$70', notes: 'Local partner network & cashless hospitalization' },
    ];
}

function getDefaultItinerary(destinationCity?: string) {
    return [
        { day: 'Arrival Day', items: [`Airport pickup to hotel in ${destinationCity || 'destination city'}`, 'Rest & acclimatization', 'Evening wellness check'] },
        { day: 'Hospital Admission', items: ['Morning transfer to hospital', 'Pre-operative tests & consultations', 'Treatment plan review'] },
        { day: 'Recovery & Follow-up', items: ['Post-treatment review', 'Physiotherapy sessions', 'Discharge & hotel transfer'] },
        { day: 'Departure Day', items: ['Final doctor consultation', 'Airport transfer', 'Departure assistance'] },
    ];
}

function getDefaultLocalGuideInfo(city?: string) {
    return {
        city: city || 'Destination City',
        highlights: ['Top-rated hospitals within 5 km', 'International restaurants & dietary support', 'Shopping & leisure zones'],
        safetyTips: ['Carry copies of passport & visa', 'Use AstraVeda Global Care verified transport partners', 'Keep emergency numbers handy'],
        culturalTips: ['Hospitals follow strict hygiene protocols', 'English widely spoken in medical centers', 'Respect local customs & dress codes in public areas'],
    };
}

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const requestedCaseId = searchParams.get('caseId');

        const cases = await prisma.case.findMany({
            where: {
                patientId: session.user.id,
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
        });

        if (cases.length === 0) {
            return NextResponse.json({ error: 'No cases found' }, { status: 404 });
        }

        const selectedCase =
            (requestedCaseId && cases.find((c) => c.id === requestedCaseId)) || cases[0];

        let travelPlan = await prisma.travelPlan.findUnique({
            where: { caseId: selectedCase.id },
            include: {
                requests: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!travelPlan) {
            travelPlan = await prisma.travelPlan.create({
                data: {
                    caseId: selectedCase.id,
                    visaChecklist: JSON.stringify(getDefaultChecklist()),
                    travelDocuments: JSON.stringify(getDefaultTravelDocuments()),
                    emergencyContacts: JSON.stringify(getDefaultEmergencyContacts()),
                    insuranceOptions: JSON.stringify(getDefaultInsuranceOptions()),
                    itinerary: JSON.stringify(getDefaultItinerary(selectedCase.destinationCity || undefined)),
                    localGuideInfo: JSON.stringify(getDefaultLocalGuideInfo(selectedCase.destinationCity || undefined)),
                },
                include: {
                    requests: true,
                },
            });
        }

        const responsePlan = {
            ...travelPlan,
            visaChecklist: safeParse(travelPlan.visaChecklist, []),
            travelDocuments: safeParse(travelPlan.travelDocuments, []),
            emergencyContacts: safeParse(travelPlan.emergencyContacts, []),
            insuranceOptions: safeParse(travelPlan.insuranceOptions, []),
            itinerary: safeParse(travelPlan.itinerary, []),
            localGuideInfo: safeParse(travelPlan.localGuideInfo, {}),
        };

        return NextResponse.json({
            plan: responsePlan,
            cases,
            selectedCaseId: selectedCase.id,
        });
    } catch (error) {
        console.error('Error fetching travel plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { caseId, updates } = body;

        if (!caseId || !updates) {
            return NextResponse.json({ error: 'caseId and updates are required' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: {
                id: caseId,
                patientId: session.user.id,
            },
            include: {
                travelPlan: true,
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (!caseRecord.travelPlan) {
            await prisma.travelPlan.create({
                data: {
                    caseId,
                    visaChecklist: JSON.stringify(getDefaultChecklist()),
                    travelDocuments: JSON.stringify(getDefaultTravelDocuments()),
                    emergencyContacts: JSON.stringify(getDefaultEmergencyContacts()),
                    insuranceOptions: JSON.stringify(getDefaultInsuranceOptions()),
                    itinerary: JSON.stringify(getDefaultItinerary(caseRecord.destinationCity || undefined)),
                    localGuideInfo: JSON.stringify(getDefaultLocalGuideInfo(caseRecord.destinationCity || undefined)),
                },
            });
        }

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

        const updatedPlan = await prisma.travelPlan.update({
            where: { caseId },
            data,
            include: { requests: true },
        });

        const responsePlan = {
            ...updatedPlan,
            visaChecklist: safeParse(updatedPlan.visaChecklist, []),
            travelDocuments: safeParse(updatedPlan.travelDocuments, []),
            emergencyContacts: safeParse(updatedPlan.emergencyContacts, []),
            insuranceOptions: safeParse(updatedPlan.insuranceOptions, []),
            itinerary: safeParse(updatedPlan.itinerary, []),
            localGuideInfo: safeParse(updatedPlan.localGuideInfo, {}),
        };

        return NextResponse.json({ plan: responsePlan });
    } catch (error) {
        console.error('Error updating travel plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

function safeParse<T>(value: string | null, fallback: T): T {
    if (!value) return fallback;
    try {
        return JSON.parse(value);
    } catch (error) {
        return fallback;
    }
}

