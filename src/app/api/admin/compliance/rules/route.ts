import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/compliance/rules
 * Get all compliance rules or filter by country
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const countryCode = searchParams.get('countryCode');
        const activeOnly = searchParams.get('activeOnly') === 'true';

        const where: any = {};
        if (countryCode) {
            where.countryCode = countryCode.toUpperCase();
        }
        if (activeOnly) {
            where.isActive = true;
        }

        const rules = await prisma.countryComplianceRule.findMany({
            where,
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                countryName: 'asc',
            },
        });

        return NextResponse.json({ rules });
    } catch (error) {
        console.error('Error fetching compliance rules:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/admin/compliance/rules
 * Create a new compliance rule
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            countryCode,
            countryName,
            requiredDocuments,
            consentForms,
            legalDisclaimers,
            treatmentRules,
            hospitalRequirements,
            doctorRequirements,
            regulatoryBody,
            regulatoryWebsite,
            notes,
        } = body;

        if (!countryCode || !countryName || !requiredDocuments) {
            return NextResponse.json(
                { error: 'Country code, country name, and required documents are required' },
                { status: 400 }
            );
        }

        // Check if rule already exists
        const existing = await prisma.countryComplianceRule.findUnique({
            where: { countryCode: countryCode.toUpperCase() },
        });

        if (existing) {
            return NextResponse.json(
                { error: 'Compliance rule for this country already exists' },
                { status: 400 }
            );
        }

        const rule = await prisma.countryComplianceRule.create({
            data: {
                countryCode: countryCode.toUpperCase(),
                countryName,
                requiredDocuments: JSON.stringify(requiredDocuments),
                consentForms: consentForms ? JSON.stringify(consentForms) : null,
                legalDisclaimers: legalDisclaimers ? JSON.stringify(legalDisclaimers) : null,
                treatmentRules: treatmentRules ? JSON.stringify(treatmentRules) : null,
                hospitalRequirements: hospitalRequirements ? JSON.stringify(hospitalRequirements) : null,
                doctorRequirements: doctorRequirements ? JSON.stringify(doctorRequirements) : null,
                regulatoryBody: regulatoryBody || null,
                regulatoryWebsite: regulatoryWebsite || null,
                notes: notes || null,
                createdById: session.user?.id,
                lastUpdated: new Date(),
            },
        });

        return NextResponse.json({ rule }, { status: 201 });
    } catch (error) {
        console.error('Error creating compliance rule:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

