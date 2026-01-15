import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';
import { deleteFile } from '@medical-tourism-project/shared-utilities';

/**
 * GET - Fetch a specific document
 */
export async function GET(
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

        const { hospitalId } = hospitalContext;
        const { id: documentId } = await params;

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

        return NextResponse.json({ document });
    } catch (error) {
        console.error('Error fetching hospital document', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * PATCH - Update a document (category, notes, visibility)
 */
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
        const { visibleToPatient, notes, category } = body;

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

        // Only allow updates to hospital-uploaded documents
        if (document.scope !== 'HOSPITAL_UPLOAD' && document.uploadedBy !== session?.user?.id) {
            return NextResponse.json({ error: 'Only hospital documents can be updated' }, { status: 403 });
        }

        const updateData: any = {};
        if (typeof visibleToPatient === 'boolean') {
            updateData.visibleToPatient = visibleToPatient;
        }
        if (typeof notes === 'string') {
            updateData.notes = notes;
        }
        if (typeof category === 'string') {
            updateData.category = category;
        }

        const updated = await prisma.document.update({
            where: { id: documentId },
            data: updateData,
        });

        await logCaseHistory(
            document.caseId,
            'DOCUMENT_UPDATED',
            `${membership.hospital.name} updated document: ${document.name}${category ? ` (Category: ${category})` : ''}`,
            membership.hospital.name
        );

        return NextResponse.json({ document: updated });
    } catch (error) {
        console.error('Error updating hospital document', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * DELETE - Delete a document
 */
export async function DELETE(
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

        // Only allow deletion of hospital-uploaded documents
        if (document.scope !== 'HOSPITAL_UPLOAD' && document.uploadedBy !== session?.user?.id) {
            return NextResponse.json({ error: 'Only hospital documents can be deleted' }, { status: 403 });
        }

        // Extract file name from URL for deletion from storage
        try {
            const urlParts = document.url.split('/');
            const fileName = urlParts[urlParts.length - 1];
            await deleteFile({
                bucket: 'documents',
                fileName: fileName,
            });
        } catch (storageError) {
            console.error('Error deleting file from storage:', storageError);
            // Continue with database deletion even if storage deletion fails
        }

        // Delete from database
        await prisma.document.delete({
            where: { id: documentId },
        });

        await logCaseHistory(
            document.caseId,
            'DOCUMENT_DELETED',
            `${membership.hospital.name} deleted document: ${document.name}`,
            membership.hospital.name
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting hospital document', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

