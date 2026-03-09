import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';
import {
    DEFAULT_FEATURE_TOGGLES,
    resolveFeatureToggle,
    getTreatmentOverride,
} from '@/lib/hospital-feature-store';

/**
 * GET /api/hospital/system-controls
 * Returns feature toggles and treatment controls for the hospital
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { specialties: true, country: true },
        });

        const featureToggles = DEFAULT_FEATURE_TOGGLES.map((t) =>
            resolveFeatureToggle(hospitalId, t)
        );

        const specialties: string[] = (() => {
            if (!hospital?.specialties) return [];
            try {
                const parsed = JSON.parse(hospital.specialties);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return typeof hospital.specialties === 'string'
                    ? hospital.specialties.split(',').map((s) => s.trim())
                    : [];
            }
        })();

        const treatmentControls = specialties.map((specialty, i) => {
            const treatmentId = specialty.toLowerCase().replace(/\s+/g, '-');
            const override = getTreatmentOverride(hospitalId, `treatment-${i}`);
            return {
                id: `treatment-${i}`,
                treatmentId,
                treatmentName: specialty,
                category: 'SPECIALTY',
                enabled: override?.enabled ?? true,
                availableCountries:
                    override?.availableCountries ??
                    (hospital?.country ? [hospital.country] : []),
                pricing: { variablePricing: true },
            };
        });

        return NextResponse.json({
            featureToggles,
            countryControls: [],
            treatmentControls,
        });
    } catch (error: any) {
        console.error('Error fetching system controls:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
