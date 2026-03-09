import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { requireHospitalSession } from '@/lib/hospital';
import {
    DEFAULT_FEATURE_TOGGLES,
    setFeatureOverride,
    type FeatureToggleStatus,
} from '@/lib/hospital-feature-store';

const VALID_STATUSES: FeatureToggleStatus[] = ['ENABLED', 'DISABLED', 'CONDITIONAL'];

/**
 * PATCH /api/hospital/system-controls/feature-toggles/[id]
 * Update the status of a feature toggle for this hospital.
 */
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const body = await request.json();
        const { status } = body as { status: FeatureToggleStatus };

        if (!status || !VALID_STATUSES.includes(status)) {
            return NextResponse.json(
                { error: `status must be one of: ${VALID_STATUSES.join(', ')}` },
                { status: 400 }
            );
        }

        const toggle = DEFAULT_FEATURE_TOGGLES.find((t) => t.id === params.id);
        if (!toggle) {
            return NextResponse.json({ error: 'Feature toggle not found' }, { status: 404 });
        }

        setFeatureOverride(hospitalId, params.id, status);

        return NextResponse.json({ ...toggle, status });
    } catch (error: any) {
        console.error('Error updating feature toggle:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
