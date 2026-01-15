import { prisma } from '@medical-tourism-project/shared-utilities';

export interface CaseRoutingCriteria {
    caseId: string;
    treatmentType?: string;
    destinationCountry?: string;
    preferredHospitalId?: string;
    preferredDoctorId?: string;
    urgency?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface RoutingResult {
    hospitalId: string;
    hospitalName: string;
    doctorId: string;
    doctorName: string;
    specialization: string;
    matchScore: number;
    matchReasons: string[];
}

export interface HospitalAvailability {
    hospitalId: string;
    isAvailable: boolean;
    availableSlots: number;
    estimatedWaitTime: number; // in days
}

export class CaseRoutingService {
    /**
     * Route a case based on treatment type, country, hospital availability, and doctor specialization
     */
    async routeCase(criteria: CaseRoutingCriteria): Promise<RoutingResult[]> {
        const caseData = await prisma.case.findUnique({
            where: { id: criteria.caseId },
            include: {
                patient: true,
            },
        });

        if (!caseData) {
            throw new Error('Case not found');
        }

        const treatmentType = criteria.treatmentType || caseData.treatmentType || undefined;
        const destinationCountry = criteria.destinationCountry || caseData.destinationCountry || undefined;
        // Convert null to undefined for type safety
        const safeTreatmentType = treatmentType === null ? undefined : treatmentType;
        const safeDestinationCountry = destinationCountry === null ? undefined : destinationCountry;

        // Step 1: Filter hospitals by country and treatment capability
        const hospitals = await this.findEligibleHospitals({
            treatmentType: safeTreatmentType,
            destinationCountry: safeDestinationCountry,
            preferredHospitalId: criteria.preferredHospitalId,
        });

        // Step 2: Check hospital availability
        const hospitalAvailability = await this.checkHospitalAvailability(
            hospitals.map((h) => h.id)
        );

        // Step 3: Find matching doctors by specialization
        const routingResults: RoutingResult[] = [];

        for (const hospital of hospitals) {
            const availability = hospitalAvailability.find(
                (a) => a.hospitalId === hospital.id
            );

            if (!availability || !availability.isAvailable) {
                continue; // Skip unavailable hospitals
            }

            const doctors = await this.findMatchingDoctors({
                hospitalId: hospital.id,
                treatmentType: safeTreatmentType,
                preferredDoctorId: criteria.preferredDoctorId,
            });

            for (const doctor of doctors) {
                const matchScore = this.calculateMatchScore({
                    hospital,
                    doctor,
                    treatmentType: safeTreatmentType,
                    destinationCountry: safeDestinationCountry,
                    availability,
                    urgency: criteria.urgency || 'MEDIUM',
                });

                const matchReasons = this.getMatchReasons({
                    hospital,
                    doctor,
                    treatmentType: safeTreatmentType,
                    destinationCountry: safeDestinationCountry,
                    availability,
                });

                routingResults.push({
                    hospitalId: hospital.id,
                    hospitalName: hospital.name,
                    doctorId: doctor.id,
                    doctorName: doctor.name,
                    specialization: doctor.specialization,
                    matchScore,
                    matchReasons,
                });
            }
        }

        // Sort by match score (highest first)
        return routingResults.sort((a, b) => b.matchScore - a.matchScore);
    }

    /**
     * Find hospitals eligible for the case based on treatment and country
     */
    private async findEligibleHospitals(filters: {
        treatmentType?: string;
        destinationCountry?: string;
        preferredHospitalId?: string;
    }) {
        const where: any = {
            isPartner: true, // Only route to partner hospitals
        };

        if (filters.preferredHospitalId) {
            where.id = filters.preferredHospitalId;
        }

        // Note: Destination model doesn't have countryCode, so we'll filter by destination name or city
        // For now, we'll get all partner hospitals and filter in memory if needed

        const hospitals = await prisma.hospital.findMany({
            where,
            include: {
                destination: true,
            },
        });

        // Filter hospitals that offer the treatment
        let filteredHospitals = hospitals;

        if (filters.treatmentType) {
            filteredHospitals = hospitals.filter((hospital) => {
                // Check if hospital has the treatment in their list
                // Note: treatments relation may not be included, so we check specialties and flagshipTreatments
                const hasTreatment =
                    hospital.specialties
                        ?.toLowerCase()
                        .includes(filters.treatmentType!.toLowerCase()) ||
                    hospital.flagshipTreatments
                        ?.toLowerCase()
                        .includes(filters.treatmentType!.toLowerCase());

                return hasTreatment;
            });
        }

        // Filter by destination country if specified (match by destination name or city)
        if (filters.destinationCountry) {
            filteredHospitals = filteredHospitals.filter((hospital) => {
                // Match by destination name or city
                const destinationName = hospital.destination?.name?.toLowerCase() || '';
                const city = hospital.city?.toLowerCase() || '';
                const countryLower = filters.destinationCountry!.toLowerCase();
                
                return (
                    destinationName.includes(countryLower) ||
                    city.includes(countryLower) ||
                    // Also check if destination slug or name matches common country names
                    hospital.destination?.slug?.includes(countryLower)
                );
            });
        }

        return filteredHospitals;
    }

    /**
     * Check availability of hospitals
     */
    private async checkHospitalAvailability(
        hospitalIds: string[]
    ): Promise<HospitalAvailability[]> {
        const results: HospitalAvailability[] = [];

        for (const hospitalId of hospitalIds) {
            // Check active case assignments for this hospital
            const activeAssignments = await prisma.caseHospitalAssignment.count({
                where: {
                    hospitalId,
                    status: {
                        in: ['ASSIGNED', 'IN_PROGRESS', 'QUOTE_PENDING'],
                    },
                },
            });

            // Check doctor availability in the hospital
            const doctors = await prisma.doctor.findMany({
                where: { hospitalId },
                include: {
                    _count: {
                        select: {
                            caseAssignments: {
                                where: {
                                    status: {
                                        in: ['ASSIGNED', 'ACCEPTED'],
                                    },
                                },
                            },
                        },
                    },
                },
            });

            const availableDoctors = doctors.filter(
                (d) => d._count.caseAssignments < 10
            ); // Max 10 active cases per doctor

            const isAvailable = availableDoctors.length > 0;
            const availableSlots = availableDoctors.length;
            const estimatedWaitTime = activeAssignments > 20 ? 14 : 7; // days

            results.push({
                hospitalId,
                isAvailable,
                availableSlots,
                estimatedWaitTime,
            });
        }

        return results;
    }

    /**
     * Find doctors matching the treatment specialization
     */
    private async findMatchingDoctors(filters: {
        hospitalId: string;
        treatmentType?: string;
        preferredDoctorId?: string;
    }) {
        const where: any = {
            hospitalId: filters.hospitalId,
        };

        if (filters.preferredDoctorId) {
            where.id = filters.preferredDoctorId;
        }

        if (filters.treatmentType) {
            // Match doctors by specialization
            where.specialization = {
                contains: filters.treatmentType,
                mode: 'insensitive',
            };
        }

        const doctors = await prisma.doctor.findMany({
            where,
            include: {
                _count: {
                    select: {
                        caseAssignments: {
                            where: {
                                status: {
                                    in: ['ASSIGNED', 'ACCEPTED'],
                                },
                            },
                        },
                    },
                },
            },
        });

        // Filter out doctors with too many active cases and sort by workload
        return doctors
            .filter((d) => d._count.caseAssignments < 10)
            .sort((a, b) => a._count.caseAssignments - b._count.caseAssignments);
    }

    /**
     * Calculate match score for routing
     */
    private calculateMatchScore(params: {
        hospital: any;
        doctor: any;
        treatmentType?: string;
        destinationCountry?: string;
        availability: HospitalAvailability;
        urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    }): number {
        let score = 0;

        // Treatment match (40 points)
        if (params.treatmentType) {
            const specializationMatch =
                params.doctor.specialization
                    ?.toLowerCase()
                    .includes(params.treatmentType.toLowerCase()) || false;
            if (specializationMatch) {
                score += 40;
            }
        }

        // Country match (20 points)
        if (params.destinationCountry) {
            const destinationName = params.hospital.destination?.name?.toLowerCase() || '';
            const city = params.hospital.city?.toLowerCase() || '';
            const countryLower = params.destinationCountry.toLowerCase();
            
            if (
                destinationName.includes(countryLower) ||
                city.includes(countryLower) ||
                params.hospital.destination?.slug?.includes(countryLower)
            ) {
                score += 20;
            }
        }

        // Hospital availability (20 points)
        if (params.availability.isAvailable) {
            score += 20;
            // Bonus for more available slots
            score += Math.min(params.availability.availableSlots * 2, 10);
        }

        // Doctor workload (10 points)
        const activeCases = params.doctor._count?.caseAssignments || 0;
        if (activeCases < 3) {
            score += 10;
        } else if (activeCases < 5) {
            score += 5;
        }

        // Urgency adjustment
        if (params.urgency === 'CRITICAL' && params.availability.estimatedWaitTime <= 3) {
            score += 10;
        } else if (params.urgency === 'HIGH' && params.availability.estimatedWaitTime <= 7) {
            score += 5;
        }

        return Math.min(score, 100); // Cap at 100
    }

    /**
     * Get reasons for the match
     */
    private getMatchReasons(params: {
        hospital: any;
        doctor: any;
        treatmentType?: string;
        destinationCountry?: string;
        availability: HospitalAvailability;
    }): string[] {
        const reasons: string[] = [];

        if (params.treatmentType) {
            reasons.push(`Specialization matches: ${params.doctor.specialization}`);
        }

        if (params.destinationCountry) {
            const location = params.hospital.destination?.name || params.hospital.city || params.destinationCountry;
            reasons.push(`Located in ${location}`);
        }

        if (params.availability.isAvailable) {
            reasons.push(
                `Available (${params.availability.availableSlots} slots, ${params.availability.estimatedWaitTime} days wait)`
            );
        }

        const activeCases = params.doctor._count?.caseAssignments || 0;
        if (activeCases < 5) {
            reasons.push('Doctor has low current workload');
        }

        return reasons;
    }

    /**
     * Route case based on treatment type only
     */
    async routeByTreatment(caseId: string, treatmentType: string): Promise<RoutingResult[]> {
        return this.routeCase({
            caseId,
            treatmentType,
        });
    }

    /**
     * Route case based on country only
     */
    async routeByCountry(caseId: string, destinationCountry: string): Promise<RoutingResult[]> {
        return this.routeCase({
            caseId,
            destinationCountry,
        });
    }

    /**
     * Route case with hospital availability check
     */
    async routeWithAvailabilityCheck(
        caseId: string,
        minAvailableSlots: number = 1
    ): Promise<RoutingResult[]> {
        const results = await this.routeCase({ caseId });
        return results.filter((r) => {
            // This would need to be enhanced with actual availability data
            return true;
        });
    }
}
