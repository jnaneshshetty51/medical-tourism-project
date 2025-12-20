import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { detectDuplicateCases } from '@/lib/duplicate-detection';

/**
 * GET /api/admin/cases/duplicates
 * Get potential duplicate cases for a given case
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const caseId = searchParams.get('caseId');

        if (!caseId) {
            return NextResponse.json({ error: 'Case ID is required' }, { status: 400 });
        }

        // Get the case
        const targetCase = await prisma.case.findUnique({
            where: { id: caseId },
            select: {
                id: true,
                patientId: true,
                treatmentType: true,
                destinationCity: true,
                medicalInfo: true,
            },
        });

        if (!targetCase) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        // Detect duplicates
        const duplicates = await detectDuplicateCases(
            {
                patientId: targetCase.patientId,
                treatmentType: targetCase.treatmentType,
                destinationCity: targetCase.destinationCity,
                medicalInfo: targetCase.medicalInfo,
            },
            60, // threshold
            30  // time window days
        );

        // Get full case details for duplicates
        const duplicateCases = await Promise.all(
            duplicates.map(async (match) => {
                const caseData = await prisma.case.findUnique({
                    where: { id: match.caseId },
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                        quotes: {
                            select: {
                                id: true,
                                totalAmount: true,
                                status: true,
                            },
                        },
                        assignedTo: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                });

                return {
                    ...caseData,
                    similarityScore: match.score,
                    similarityReasons: match.reasons,
                };
            })
        );

        return NextResponse.json({
            duplicates: duplicateCases,
            count: duplicateCases.length,
        });
    } catch (error) {
        console.error('Error detecting duplicates:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

