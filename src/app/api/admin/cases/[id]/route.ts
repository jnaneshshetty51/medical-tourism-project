import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

async function requireAdmin(session: any) {
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'STAFF')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return null;
}

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        const authError = await requireAdmin(session);
        if (authError) return authError;

        const { id } = params;

        const caseData = await prisma.case.findUnique({
            where: { id },
            select: {
                id: true,
                referenceNumber: true,
                status: true,
                source: true,
                treatmentType: true,
                destinationCity: true,
                destinationCountry: true,
                isCommunicationPaused: true,
                disputeStatus: true,
                disputeCategory: true,
                internalNotes: true,
                createdAt: true,
                updatedAt: true,
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        country: true,
                        phone: true,
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
                hospitalAssignments: {
                    where: { status: { not: 'REJECTED' } },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    select: {
                        status: true,
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                                type: true,
                            },
                        },
                    },
                },
                _count: {
                    select: {
                        quotes: true,
                        payments: true,
                        medicalOpinions: true,
                        notes: true,
                    },
                },
            },
        });

        if (!caseData) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        // Flatten hospital from the latest assignment
        const primaryAssignment = caseData.hospitalAssignments[0];
        const hospital = primaryAssignment?.hospital ?? null;

        return NextResponse.json({
            case: {
                ...caseData,
                caseNumber: caseData.referenceNumber || caseData.id,
                patientId: caseData.patient.id,
                hospital,
                hospitalAssignments: undefined,
            },
        });
    } catch (error: any) {
        console.error('Error fetching admin case detail:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
