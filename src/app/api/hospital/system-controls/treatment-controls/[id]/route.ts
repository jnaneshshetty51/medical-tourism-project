import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';
import { setTreatmentOverride, getTreatmentOverride } from '@/lib/hospital-feature-store';

/**
 * PATCH /api/hospital/system-controls/treatment-controls/[id]
 * Update the enabled state or available countries for a treatment control.
 * The [id] is in the form "treatment-{index}" as returned by the GET endpoint.
 */
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const body = await request.json();
        const { enabled, availableCountries } = body as {
            enabled?: boolean;
            availableCountries?: string[];
        };

        if (enabled === undefined && availableCountries === undefined) {
            return NextResponse.json(
                { error: 'At least one of enabled or availableCountries is required' },
                { status: 400 }
            );
        }

        // Retrieve existing override (or defaults) so we can do a partial update
        const existing = getTreatmentOverride(hospitalId, params.id) ?? {
            enabled: true,
            availableCountries: [],
        };

        const updated = {
            enabled: enabled ?? existing.enabled,
            availableCountries: availableCountries ?? existing.availableCountries,
        };

        setTreatmentOverride(hospitalId, params.id, updated);

        // Re-derive treatment name from hospital specialties for the response
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { specialties: true },
        });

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

        const index = parseInt(params.id.replace('treatment-', ''), 10);
        const specialty = specialties[index];

        return NextResponse.json({
            id: params.id,
            treatmentId: specialty ? specialty.toLowerCase().replace(/\s+/g, '-') : params.id,
            treatmentName: specialty ?? params.id,
            category: 'SPECIALTY',
            ...updated,
        });
    } catch (error: any) {
        console.error('Error updating treatment control:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
