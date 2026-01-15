export interface TravelHandoffData {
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
export declare function handoffToTravelCoordination(data: TravelHandoffData): Promise<{
    success: boolean;
    travelPlanId?: string;
    travelCoordinationId?: string;
    error?: string;
}>;
/**
 * Get travel coordination status for a case
 */
export declare function getTravelCoordinationStatus(caseId: string): Promise<{
    coordination: ({
        hospital: {
            id: string;
            name: string;
            city: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        caseId: string;
        status: string;
        notes: string | null;
        hospitalId: string;
        arrivalDate: Date | null;
        arrivalFlightNo: string | null;
        arrivalAirport: string | null;
        arrivalTime: string | null;
        departureDate: Date | null;
        departureFlightNo: string | null;
        departureTime: string | null;
        pickupRequired: boolean;
        pickupArranged: boolean;
        pickupDriver: string | null;
        pickupVehicle: string | null;
        pickupNotes: string | null;
        hotelName: string | null;
        hotelAddress: string | null;
        hotelPhone: string | null;
        hotelCheckIn: Date | null;
        hotelCheckOut: Date | null;
        hotelConfirmation: string | null;
        hotelDistance: number | null;
        hotelRating: number | null;
        hotelPricePerNight: number | null;
        visaRequired: boolean;
        visaType: string | null;
        visaStatus: string | null;
        visaApplicationDate: Date | null;
        visaApprovalDate: Date | null;
        visaNotes: string | null;
        guideRequired: boolean;
        guideArranged: boolean;
        guideName: string | null;
        guideContact: string | null;
        guideLanguages: string | null;
        guideServices: string | null;
        transportType: string | null;
        transportArranged: boolean;
        transportDetails: string | null;
        transportCost: number | null;
        itinerary: string | null;
        localEmergency: string | null;
        hospitalContact: string | null;
        specialRequirements: string | null;
    }) | null;
    travelPlan: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        caseId: string;
        visaStatus: string;
        visaNotes: string | null;
        itinerary: string | null;
        visaChecklist: string | null;
        flightStatus: string;
        flightDetails: string | null;
        hotelStatus: string;
        hotelDetails: string | null;
        airportPickupStatus: string;
        airportPickupDetails: string | null;
        travelDocuments: string | null;
        emergencyContacts: string | null;
        insuranceOptions: string | null;
        localGuideInfo: string | null;
        currencyPreference: string;
        currencyNotes: string | null;
    } | null;
}>;
/**
 * Update travel coordination status
 */
export declare function updateTravelCoordinationStatus(caseId: string, updates: {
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
}): Promise<{
    success: boolean;
}>;
//# sourceMappingURL=travel-handoff.d.ts.map