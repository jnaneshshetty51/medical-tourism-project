import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { deriveHospitalSla, requireHospitalSession } from '@/lib/hospital';

const STATUS_GROUPS: Record<string, string[]> = {
    pending: ['PENDING', 'SUBMITTED', 'QUOTE_SHARED'],
    revisions: ['REVISION_REQUESTED'],
    approved: ['APPROVED', 'ACCEPTED'],
};

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            const statusCode = err?.status || 500;
            return NextResponse.json({ error: err.message }, { status: statusCode });
        }

        const { hospitalId, membership } = hospitalContext;
        const { searchParams } = new URL(req.url);
        const q = searchParams.get('q');
        const statusFilter = searchParams.get('status');
        const slaFilter = searchParams.get('sla');
        const cityFilter = searchParams.get('city');

        const statusArray = statusFilter
            ? statusFilter.split(',').flatMap((token) => STATUS_GROUPS[token] || token).filter(Boolean)
            : undefined;

        const cases = await prisma.case.findMany({
            where: {
                OR: [
                    { quotes: { some: { hospitalId } } },
                    { hospitalAssignments: { some: { hospitalId } } },
                ],
                ...(statusArray ? { status: { in: statusArray } } : {}),
                ...(cityFilter ? { destinationCity: cityFilter } : {}),
                ...(q
                    ? {
                        OR: [
                            { id: { contains: q, mode: 'insensitive' } },
                            { treatmentType: { contains: q, mode: 'insensitive' } },
                            { destinationCity: { contains: q, mode: 'insensitive' } },
                            {
                                patient: {
                                    OR: [
                                        { name: { contains: q, mode: 'insensitive' } },
                                        { email: { contains: q, mode: 'insensitive' } },
                                    ],
                                },
                            },
                        ],
                    }
                    : {}),
            },
            include: {
                patient: { select: { name: true, email: true } },
                quotes: {
                    where: { hospitalId },
                    select: {
                        id: true,
                        status: true,
                        procedureName: true,
                        costMin: true,
                        costMax: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },
                hospitalAssignments: {
                    where: { hospitalId },
                    orderBy: { createdAt: 'desc' },
                },
            },
            orderBy: { updatedAt: 'desc' },
        });

        const decoratedCases = cases.map((caseItem) => {
            const sla = deriveHospitalSla(caseItem);
            const assignment = caseItem.hospitalAssignments[0];
            return {
                id: caseItem.id,
                treatmentType: caseItem.treatmentType,
                destinationCity: caseItem.destinationCity,
                status: caseItem.status,
                patientName: caseItem.patient.name,
                patientEmail: caseItem.patient.email,
                updatedAt: caseItem.updatedAt,
                latestQuote: caseItem.quotes[0] ?? null,
                slaDueAt: sla.dueAt,
                slaStatus: sla.status,
                hoursRemaining: sla.remainingHours,
                assignmentId: assignment?.id || null,
                assignmentStatus: assignment?.status || null,
                assignmentDueDate: assignment?.dueDate || null,
                assignmentInstructions: assignment?.instructions || null,
            };
        });

        const filteredCases = slaFilter
            ? decoratedCases.filter((caseItem) => {
                if (slaFilter === 'overdue') return caseItem.slaStatus === 'RED';
                if (slaFilter === 'due_soon') return caseItem.slaStatus === 'AMBER';
                if (slaFilter === 'healthy') return caseItem.slaStatus === 'GREEN';
                return true;
            })
            : decoratedCases;

        const assignmentList = cases.flatMap((caseItem) => caseItem.hospitalAssignments);
        const stats = {
            totalAssigned: assignmentList.length || decoratedCases.length,
            drafts: cases.filter((caseItem) =>
                caseItem.quotes.some((quote) => quote.status === 'DRAFT')
            ).length,
            pendingQuotes: cases.filter((caseItem) =>
                caseItem.quotes.some((quote) => ['PENDING', 'SUBMITTED'].includes(quote.status))
            ).length,
            awaitingResponse: cases.filter((caseItem) =>
                caseItem.quotes.some((quote) => quote.status === 'REVISION_REQUESTED')
            ).length,
            confirmed: cases.filter((caseItem) =>
                caseItem.quotes.some((quote) => ['APPROVED', 'ACCEPTED'].includes(quote.status))
            ).length,
        };

        const availableCities = Array.from(
            new Set(cases.map((caseItem) => caseItem.destinationCity).filter(Boolean))
        );

        return NextResponse.json({
            hospital: {
                id: membership.hospital.id,
                name: membership.hospital.name,
                city: membership.hospital.city,
            },
            stats,
            filters: {
                cities: availableCities,
            },
            cases: filteredCases,
        });
    } catch (error) {
        console.error('Error fetching hospital cases', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

