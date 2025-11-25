import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { requireHospitalSession } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId, membership } = hospitalContext;
        const { id: documentId } = await params;
        const body = await request.json();
        const { visibleToPatient, notes } = body;

        const document = await prisma.document.findUnique({
            where: { id: documentId },
            include: {
                case: {
                    select: {
                        id: true,
                        quotes: { select: { hospitalId: true } },
                        hospitalAssignments: { select: { hospitalId: true } },
                    },
                },
            },
        });

        if (!document) {
            return NextResponse.json({ error: 'Document not found' }, { status: 404 });
        }

        const hasAccess =
            document.case.quotes.some((quote) => quote.hospitalId === hospitalId) ||
            document.case.hospitalAssignments.some((assignment) => assignment.hospitalId === hospitalId);
        if (!hasAccess) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        if (document.scope !== 'HOSPITAL_UPLOAD') {
            return NextResponse.json({ error: 'Only hospital documents can be updated' }, { status: 403 });
        }

        const updated = await prisma.document.update({
            where: { id: documentId },
            data: {
                visibleToPatient:
                    typeof visibleToPatient === 'boolean' ? visibleToPatient : document.visibleToPatient,
                notes: typeof notes === 'string' ? notes : document.notes,
            },
        });

        await logCaseHistory(
            document.caseId,
            'DOCUMENT_UPDATED',
            `${membership.hospital.name} updated document visibility`,
            membership.hospital.name
        );

        return NextResponse.json({ document: updated });
    } catch (error) {
        console.error('Error updating hospital document', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

