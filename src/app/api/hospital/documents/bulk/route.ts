import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';
import { deleteFile } from '@medical-tourism-project/shared-utilities';

/**
 * POST - Bulk operations on documents (delete, update category)
 */
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId, membership } = hospitalContext;
        const body = await req.json();
        const { action, documentIds, category } = body;

        if (!action || !documentIds || !Array.isArray(documentIds) || documentIds.length === 0) {
            return NextResponse.json(
                { error: 'Action and documentIds array are required' },
                { status: 400 }
            );
        }

        // Fetch all documents and verify access
        const documents = await prisma.document.findMany({
            where: {
                id: { in: documentIds },
            },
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

        // Filter documents that hospital has access to and can modify
        const accessibleDocuments = documents.filter((doc) => {
            const hasAccess =
                doc.case.quotes.some((quote) => quote.hospitalId === hospitalId) ||
                doc.case.hospitalAssignments.some((assignment) => assignment.hospitalId === hospitalId);
            const canModify = doc.scope === 'HOSPITAL_UPLOAD' || doc.uploadedBy === session?.user?.id;
            return hasAccess && canModify;
        });

        if (accessibleDocuments.length === 0) {
            return NextResponse.json(
                { error: 'No accessible documents found for bulk operation' },
                { status: 403 }
            );
        }

        const accessibleIds = accessibleDocuments.map((d) => d.id);
        const caseIds = [...new Set(accessibleDocuments.map((d) => d.caseId))];

        if (action === 'delete') {
            // Delete files from storage
            for (const doc of accessibleDocuments) {
                try {
                    const urlParts = doc.url.split('/');
                    const fileName = urlParts[urlParts.length - 1];
                    await deleteFile({
                        bucket: 'documents',
                        fileName: fileName,
                    });
                } catch (storageError) {
                    console.error(`Error deleting file ${doc.id} from storage:`, storageError);
                    // Continue with database deletion
                }
            }

            // Delete from database
            await prisma.document.deleteMany({
                where: {
                    id: { in: accessibleIds },
                },
            });

            // Log history for each case
            for (const caseId of caseIds) {
                const caseDocs = accessibleDocuments.filter((d) => d.caseId === caseId);
                await logCaseHistory(
                    caseId,
                    'DOCUMENTS_DELETED',
                    `${membership.hospital.name} deleted ${caseDocs.length} document(s)`,
                    membership.hospital.name
                );
            }

            return NextResponse.json({
                success: true,
                deleted: accessibleIds.length,
                message: `Successfully deleted ${accessibleIds.length} document(s)`,
            });
        } else if (action === 'updateCategory') {
            if (!category) {
                return NextResponse.json({ error: 'Category is required for updateCategory action' }, { status: 400 });
            }

            // Update category for all accessible documents
            await prisma.document.updateMany({
                where: {
                    id: { in: accessibleIds },
                },
                data: {
                    category,
                },
            });

            // Log history for each case
            for (const caseId of caseIds) {
                const caseDocs = accessibleDocuments.filter((d) => d.caseId === caseId);
                await logCaseHistory(
                    caseId,
                    'DOCUMENTS_UPDATED',
                    `${membership.hospital.name} updated category for ${caseDocs.length} document(s) to ${category}`,
                    membership.hospital.name
                );
            }

            return NextResponse.json({
                success: true,
                updated: accessibleIds.length,
                message: `Successfully updated ${accessibleIds.length} document(s)`,
            });
        } else {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }
    } catch (error) {
        console.error('Error performing bulk document operation:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

