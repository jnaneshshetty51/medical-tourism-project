import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { applyComplianceRulesToCase, getCaseComplianceStatus, calculateComplianceScore } from '@/lib/compliance-engine';

/**
 * GET /api/admin/cases/[id]/compliance
 * Get compliance status for a case
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const compliance = await getCaseComplianceStatus(id);
        
        // Calculate scores for each compliance record
        const complianceWithScores = compliance.map(c => ({
            ...c,
            complianceScore: calculateComplianceScore(c),
        }));

        return NextResponse.json({ compliance: complianceWithScores });
    } catch (error) {
        console.error('Error fetching case compliance:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/admin/cases/[id]/compliance
 * Apply compliance rules to a case
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { countryCode, treatmentType } = body;

        if (!countryCode) {
            return NextResponse.json(
                { error: 'Country code is required' },
                { status: 400 }
            );
        }

        const result = await applyComplianceRulesToCase(id, countryCode, treatmentType);

        if (!result.success) {
            return NextResponse.json(
                { error: result.error },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            complianceId: result.complianceId,
            message: 'Compliance rules applied successfully',
        });
    } catch (error) {
        console.error('Error applying compliance rules:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

