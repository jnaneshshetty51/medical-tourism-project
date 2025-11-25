import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id || session.user.role !== 'HOSPITAL') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const membership = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!membership) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const hospitalId = membership.hospitalId;

        const cases = await prisma.case.findMany({
            where: {
                quotes: {
                    some: {
                        hospitalId,
                    },
                },
            },
            include: {
                patient: {
                    select: { name: true, email: true },
                },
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
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });

        const stats = {
            totalAssigned: cases.length,
            pendingQuotes: cases.filter((caseItem) =>
                caseItem.quotes.some((quote) => quote.status === 'PENDING')
            ).length,
            awaitingResponse: cases.filter((caseItem) =>
                caseItem.quotes.some((quote) => quote.status === 'REVISION_REQUESTED')
            ).length,
            confirmed: cases.filter((caseItem) =>
                caseItem.quotes.some((quote) => quote.status === 'ACCEPTED')
            ).length,
        };

        return NextResponse.json({
            hospital: {
                id: membership.hospital.id,
                name: membership.hospital.name,
                city: membership.hospital.city,
            },
            stats,
            cases: cases.map((caseItem) => ({
                id: caseItem.id,
                treatmentType: caseItem.treatmentType,
                destinationCity: caseItem.destinationCity,
                status: caseItem.status,
                patientName: caseItem.patient.name,
                patientEmail: caseItem.patient.email,
                updatedAt: caseItem.updatedAt,
                latestQuote: caseItem.quotes[0] ?? null,
            })),
        });
    } catch (error) {
        console.error('Error fetching hospital cases', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

