import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { requireHospitalSession } from '@/lib/hospital';
import { setCountryOverride, getCountryOverride } from '@/lib/hospital-feature-store';

/**
 * PATCH /api/hospital/system-controls/country-controls/[id]
 * Update enabled state or per-feature overrides for a country.
 */
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const body = await request.json();
        const { enabled, features } = body as {
            enabled?: boolean;
            features?: Record<string, boolean>;
        };

        if (enabled === undefined && features === undefined) {
            return NextResponse.json(
                { error: 'At least one of enabled or features is required' },
                { status: 400 }
            );
        }

        const existing = getCountryOverride(hospitalId, params.id) ?? {
            enabled: true,
            features: {},
        };

        const updated = {
            enabled: enabled ?? existing.enabled,
            features: features
                ? { ...existing.features, ...features }
                : existing.features,
        };

        setCountryOverride(hospitalId, params.id, updated);

        return NextResponse.json({
            id: params.id,
            countryCode: params.id,
            ...updated,
        });
    } catch (error: any) {
        console.error('Error updating country control:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
