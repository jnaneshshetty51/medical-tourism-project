import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/compliance/rules/[id]
 * Get a specific compliance rule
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
        const rule = await prisma.countryComplianceRule.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!rule) {
            return NextResponse.json({ error: 'Rule not found' }, { status: 404 });
        }

        return NextResponse.json({ rule });
    } catch (error) {
        console.error('Error fetching compliance rule:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/admin/compliance/rules/[id]
 * Update a compliance rule
 */
export async function PUT(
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

        const updateData: any = {
            updatedAt: new Date(),
            lastUpdated: new Date(),
        };

        if (body.countryName) updateData.countryName = body.countryName;
        if (body.requiredDocuments) updateData.requiredDocuments = JSON.stringify(body.requiredDocuments);
        if (body.consentForms !== undefined) updateData.consentForms = body.consentForms ? JSON.stringify(body.consentForms) : null;
        if (body.legalDisclaimers !== undefined) updateData.legalDisclaimers = body.legalDisclaimers ? JSON.stringify(body.legalDisclaimers) : null;
        if (body.treatmentRules !== undefined) updateData.treatmentRules = body.treatmentRules ? JSON.stringify(body.treatmentRules) : null;
        if (body.hospitalRequirements !== undefined) updateData.hospitalRequirements = body.hospitalRequirements ? JSON.stringify(body.hospitalRequirements) : null;
        if (body.doctorRequirements !== undefined) updateData.doctorRequirements = body.doctorRequirements ? JSON.stringify(body.doctorRequirements) : null;
        if (body.regulatoryBody !== undefined) updateData.regulatoryBody = body.regulatoryBody || null;
        if (body.regulatoryWebsite !== undefined) updateData.regulatoryWebsite = body.regulatoryWebsite || null;
        if (body.notes !== undefined) updateData.notes = body.notes || null;
        if (body.isActive !== undefined) updateData.isActive = body.isActive;

        const rule = await prisma.countryComplianceRule.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json({ rule });
    } catch (error) {
        console.error('Error updating compliance rule:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/admin/compliance/rules/[id]
 * Delete a compliance rule
 */
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        await prisma.countryComplianceRule.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting compliance rule:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

