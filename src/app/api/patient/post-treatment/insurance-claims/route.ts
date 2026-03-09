import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const serializeDocuments = (docs?: any) => {
    if (!docs) return undefined;
    try {
        return JSON.stringify(docs);
    } catch {
        return undefined;
    }
};

const parseDocuments = (docs?: string | null) => {
    if (!docs) return [];
    try {
        return JSON.parse(docs);
    } catch {
        return [];
    }
};

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const caseId = searchParams.get('caseId');

        const where: any = {
            case: { patientId: session.user.id },
        };
        if (caseId) where.caseId = caseId;

        const claims = await prisma.insuranceClaim.findMany({
            where,
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true, referenceNumber: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        const parsed = claims.map(c => ({
            ...c,
            documents: parseDocuments(c.documents as string | null),
        }));

        return NextResponse.json({ claims: parsed });
    } catch (error) {
        console.error('Error fetching insurance claims:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const {
            caseId,
            providerName,
            policyNumber,
            claimNumber,
            status,
            amountClaimed,
            contactEmail,
            documents,
            notes,
        } = await request.json();

        if (!caseId) {
            return NextResponse.json({ error: 'Case is required' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const insuranceClaim = await prisma.insuranceClaim.create({
            data: {
                caseId,
                providerName,
                policyNumber,
                claimNumber,
                status,
                amountClaimed,
                contactEmail,
                documents: serializeDocuments(documents),
                notes,
                submittedAt: status === 'SUBMITTED' ? new Date() : undefined,
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ insuranceClaim });
    } catch (error) {
        console.error('Error creating insurance claim:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id, status, amountApproved, documents, notes } = await request.json();

        if (!id) {
            return NextResponse.json({ error: 'Claim id is required' }, { status: 400 });
        }

        const existing = await prisma.insuranceClaim.findFirst({
            where: { id, case: { patientId: session.user.id } },
        });

        if (!existing) {
            return NextResponse.json({ error: 'Insurance claim not found' }, { status: 404 });
        }

        const updated = await prisma.insuranceClaim.update({
            where: { id },
            data: {
                status: status ?? existing.status,
                amountApproved: typeof amountApproved === 'number' ? amountApproved : existing.amountApproved,
                documents: documents ? serializeDocuments(documents) : existing.documents,
                notes: typeof notes === 'string' ? notes : existing.notes,
                submittedAt: status === 'SUBMITTED' ? new Date() : existing.submittedAt,
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ insuranceClaim: updated });
    } catch (error) {
        console.error('Error updating insurance claim:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

