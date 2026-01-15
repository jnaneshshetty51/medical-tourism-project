import { prisma } from '@medical-tourism-project/shared-utilities';

interface TravelHandoffData {
    caseId: string;
    hospitalId: string;
    destinationCity?: string | null;
    destinationCountry?: string | null;
    patientId: string;
    quoteId: string;
}

/**
 * Automatically hand off case to travel/logistics modules when treatment is confirmed
 * Creates TravelPlan and TravelCoordination records
 */
export async function handoffToTravelCoordination(data: TravelHandoffData): Promise<{
    success: boolean;
    travelPlanId?: string;
    travelCoordinationId?: string;
    error?: string;
}> {
    try {
        const { caseId, hospitalId, destinationCity, destinationCountry, patientId, quoteId } = data;

        // Check if travel coordination already exists
        const existing = await prisma.travelCoordination.findUnique({
            where: { caseId },
        });

        if (existing) {
            return {
                success: true,
                travelPlanId: undefined,
                travelCoordinationId: existing.id,
            };
        }

        // Get patient and case details
        const caseData = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true,
                                phone: true,
                                country: true,
                                city: true,
                            },
                        },
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                    },
                },
            },
        });

        if (!caseData) {
            return { success: false, error: 'Case not found' };
        }

        // Create TravelPlan and TravelCoordination in a transaction
        const result = await prisma.$transaction(async (tx) => {
            // Create TravelPlan
            const travelPlan = await tx.travelPlan.create({
                data: {
                    caseId,
                    visaStatus: 'PENDING',
                    flightStatus: 'NOT_BOOKED',
                    hotelStatus: 'NOT_BOOKED',
                    airportPickupStatus: 'NOT_SCHEDULED',
                    currencyPreference: 'USD',
                },
            });

            // Create TravelCoordination
            const travelCoordination = await tx.travelCoordination.create({
                data: {
                    caseId,
                    hospitalId,
                    status: 'PLANNING',
                    visaRequired: destinationCountry && destinationCountry !== caseData.patient.user.country,
                    pickupRequired: true,
                    guideRequired: false, // Can be updated later
                    transportArranged: false,
                },
            });

            // Create initial travel coordination tasks
            const travelTasks = [
                {
                    title: 'Visa Application & Documentation',
                    description: `Initiate visa application process for travel to ${destinationCountry || destinationCity || 'destination'}. Medical visa required.`,
                    type: 'VISA',
                    priority: 'HIGH',
                    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                },
                {
                    title: 'Flight Booking Coordination',
                    description: `Coordinate flight options and travel dates. Patient from ${caseData.patient.user.country || 'home country'}.`,
                    type: 'FLIGHT',
                    priority: 'HIGH',
                    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days
                },
                {
                    title: 'Hotel/Accommodation Booking',
                    description: `Arrange accommodation near hospital. Consider proximity, comfort, and patient preferences.`,
                    type: 'HOTEL',
                    priority: 'MEDIUM',
                    dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days
                },
                {
                    title: 'Airport Pickup Arrangement',
                    description: `Arrange airport pickup service. Confirm arrival details and provide driver contact information.`,
                    type: 'PICKUP',
                    priority: 'MEDIUM',
                    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
                },
            ];

            for (const task of travelTasks) {
                await tx.caseTask.create({
                    data: {
                        caseId,
                        title: task.title,
                        notes: task.description,
                        dueDate: task.dueDate,
                        status: 'PENDING',
                        assignedToId: caseData.assignedToId || null,
                    },
                });
            }

            // Create history entry
            await tx.caseHistory.create({
                data: {
                    caseId,
                    action: 'TRAVEL_COORDINATION_INITIATED',
                    details: 'Case automatically handed off to travel/logistics coordination module',
                    performedBy: 'SYSTEM',
                },
            });

            return {
                travelPlanId: travelPlan.id,
                travelCoordinationId: travelCoordination.id,
            };
        });

        return {
            success: true,
            travelPlanId: result.travelPlanId,
            travelCoordinationId: result.travelCoordinationId,
        };
    } catch (error) {
        console.error('Error in travel coordination handoff:', error);
        return {
            success: false,
            error: 'Failed to initiate travel coordination',
        };
    }
}

/**
 * Get travel coordination status for a case
 */
export async function getTravelCoordinationStatus(caseId: string) {
    const coordination = await prisma.travelCoordination.findUnique({
        where: { caseId },
        include: {
            hospital: {
                select: {
                    id: true,
                    name: true,
                    city: true,
                },
            },
        },
    });

    const travelPlan = await prisma.travelPlan.findUnique({
        where: { caseId },
    });

    return {
        coordination,
        travelPlan,
    };
}

/**
 * Update travel coordination status
 */
export async function updateTravelCoordinationStatus(
    caseId: string,
    updates: {
        visaStatus?: string;
        flightStatus?: string;
        hotelStatus?: string;
        airportPickupStatus?: string;
        arrivalDate?: Date;
        departureDate?: Date;
        hotelName?: string;
        hotelCheckIn?: Date;
        hotelCheckOut?: Date;
        pickupArranged?: boolean;
        visaApprovalDate?: Date;
    }
) {
    const { coordination, travelPlan } = await getTravelCoordinationStatus(caseId);

    if (!coordination || !travelPlan) {
        throw new Error('Travel coordination not found for this case');
    }

    // Update TravelPlan
    const travelPlanUpdates: any = {};
    if (updates.visaStatus) travelPlanUpdates.visaStatus = updates.visaStatus;
    if (updates.flightStatus) travelPlanUpdates.flightStatus = updates.flightStatus;
    if (updates.hotelStatus) travelPlanUpdates.hotelStatus = updates.hotelStatus;
    if (updates.airportPickupStatus) travelPlanUpdates.airportPickupStatus = updates.airportPickupStatus;

    if (Object.keys(travelPlanUpdates).length > 0) {
        await prisma.travelPlan.update({
            where: { id: travelPlan.id },
            data: travelPlanUpdates,
        });
    }

    // Update TravelCoordination
    const coordinationUpdates: any = {};
    if (updates.arrivalDate) coordinationUpdates.arrivalDate = updates.arrivalDate;
    if (updates.departureDate) coordinationUpdates.departureDate = updates.departureDate;
    if (updates.hotelName) coordinationUpdates.hotelName = updates.hotelName;
    if (updates.hotelCheckIn) coordinationUpdates.hotelCheckIn = updates.hotelCheckIn;
    if (updates.hotelCheckOut) coordinationUpdates.hotelCheckOut = updates.hotelCheckOut;
    if (updates.pickupArranged !== undefined) coordinationUpdates.pickupArranged = updates.pickupArranged;
    if (updates.visaApprovalDate) {
        coordinationUpdates.visaApprovalDate = updates.visaApprovalDate;
        coordinationUpdates.visaStatus = 'APPROVED';
    }

    if (Object.keys(coordinationUpdates).length > 0) {
        await prisma.travelCoordination.update({
            where: { id: coordination.id },
            data: coordinationUpdates,
        });

        // Create history entry
        await prisma.caseHistory.create({
            data: {
                caseId,
                action: 'TRAVEL_COORDINATION_UPDATED',
                details: 'Travel coordination details updated',
                performedBy: 'SYSTEM',
            },
        });
    }

    return { success: true };
}

