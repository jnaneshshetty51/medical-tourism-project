import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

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
        {
            id: 'visa',
            title: 'Medical Visa Approval',
            status: 'PENDING',
            description: 'Issued by Indian Embassy/Consulate',
        },
        { id: 'passport', title: 'Passport Copy', status: 'PENDING', description: 'All traveler passport copies' },
        {
            id: 'medical-records',
            title: 'Medical Records',
            status: 'PENDING',
            description: 'Recent reports and doctor notes',
        },
        {
            id: 'insurance',
            title: 'Travel Insurance Proof',
            status: 'PENDING',
            description: 'Mandatory for treatment coverage',
        },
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
        {
            provider: 'Allianz Care',
            plan: 'Global Medical Comprehensive',
            coverage: '$500,000',
            premium: '$120',
            notes: 'Covers medical complications & travel delays',
        },
        {
            provider: 'IMG Global',
            plan: 'Medical Tourism Plus',
            coverage: '$250,000',
            premium: '$95',
            notes: 'Includes medical evacuation & cancellations',
        },
        {
            provider: 'TrawellTag',
            plan: 'India Medical Elite',
            coverage: '$150,000',
            premium: '$70',
            notes: 'Local partner network & cashless hospitalization',
        },
    ];
}

function getDefaultItinerary(destinationCity?: string) {
    return [
        {
            day: 'Arrival Day',
            items: [
                `Airport pickup to hotel in ${destinationCity || 'destination city'}`,
                'Rest & acclimatization',
                'Evening wellness check',
            ],
        },
        {
            day: 'Hospital Admission',
            items: [
                'Morning transfer to hospital',
                'Pre-operative tests & consultations',
                'Treatment plan review',
            ],
        },
        {
            day: 'Recovery & Follow-up',
            items: ['Post-treatment review', 'Physiotherapy sessions', 'Discharge & hotel transfer'],
        },
        {
            day: 'Departure Day',
            items: ['Final doctor consultation', 'Airport transfer', 'Departure assistance'],
        },
    ];
}

function getDefaultLocalGuideInfo(city?: string) {
    return {
        city: city || 'Destination City',
        highlights: ['Top-rated hospitals within 5 km', 'International restaurants & dietary support', 'Shopping & leisure zones'],
        safetyTips: [
            'Carry copies of passport & visa',
            'Use AstraVeda Global Care verified transport partners',
            'Keep emergency numbers handy',
        ],
        culturalTips: [
            'Hospitals follow strict hygiene protocols',
            'English widely spoken in medical centers',
            'Respect local customs & dress codes in public areas',
        ],
    };
}

// GET /api/patient/travel
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const requestedCaseId = req.query.caseId as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const cases = await prisma.case.findMany({
                where: {
                    patientId: userId,
                },
                orderBy: { createdAt: 'desc' },
                take: 5,
            });

            if (cases.length === 0) {
                return res.status(404).json({ error: 'No cases found' });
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
                        itinerary: JSON.stringify(
                            getDefaultItinerary(selectedCase.destinationCity || undefined)
                        ),
                        localGuideInfo: JSON.stringify(
                            getDefaultLocalGuideInfo(selectedCase.destinationCity || undefined)
                        ),
                    },
                    include: {
                        requests: true,
                    },
                });
            }

            const responsePlan = {
                ...travelPlan,
                visaChecklist: travelPlan.visaChecklist
                    ? JSON.parse(travelPlan.visaChecklist)
                    : getDefaultChecklist(),
                travelDocuments: travelPlan.travelDocuments
                    ? JSON.parse(travelPlan.travelDocuments)
                    : getDefaultTravelDocuments(),
                emergencyContacts: travelPlan.emergencyContacts
                    ? JSON.parse(travelPlan.emergencyContacts)
                    : getDefaultEmergencyContacts(),
                insuranceOptions: travelPlan.insuranceOptions
                    ? JSON.parse(travelPlan.insuranceOptions)
                    : getDefaultInsuranceOptions(),
                itinerary: travelPlan.itinerary
                    ? JSON.parse(travelPlan.itinerary)
                    : getDefaultItinerary(selectedCase.destinationCity || undefined),
                localGuideInfo: travelPlan.localGuideInfo
                    ? JSON.parse(travelPlan.localGuideInfo)
                    : getDefaultLocalGuideInfo(selectedCase.destinationCity || undefined),
            };

            return res.json({ travelPlan: responsePlan });
        } catch (error) {
            console.error('Error fetching travel plan:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
