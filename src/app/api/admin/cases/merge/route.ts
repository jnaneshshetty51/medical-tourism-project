import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

/**
 * POST /api/admin/cases/merge
 * Merge duplicate cases into the original case
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { originalCaseId, duplicateCaseIds, mergeStrategy = 'keep_original' } = body;

        if (!originalCaseId || !duplicateCaseIds || !Array.isArray(duplicateCaseIds)) {
            return NextResponse.json(
                { error: 'Original case ID and duplicate case IDs are required' },
                { status: 400 }
            );
        }

        // Verify original case exists
        const originalCase = await prisma.case.findUnique({
            where: { id: originalCaseId },
        });

        if (!originalCase) {
            return NextResponse.json({ error: 'Original case not found' }, { status: 404 });
        }

        // Verify duplicate cases exist
        const duplicateCases = await prisma.case.findMany({
            where: {
                id: { in: duplicateCaseIds },
            },
        });

        if (duplicateCases.length !== duplicateCaseIds.length) {
            return NextResponse.json(
                { error: 'Some duplicate cases not found' },
                { status: 404 }
            );
        }

        // Prevent merging if any case is already merged
        const alreadyMerged = duplicateCases.some((c) => c.isDuplicate && c.originalCaseId);
        if (alreadyMerged) {
            return NextResponse.json(
                { error: 'One or more cases are already merged' },
                { status: 400 }
            );
        }

        // Start transaction
        const result = await prisma.$transaction(async (tx) => {
            const mergedData: any = {
                notes: [],
                documents: [],
                quotes: [],
                messages: [],
            };

            // Collect data from duplicate cases based on merge strategy
            for (const duplicateCase of duplicateCases) {
                // Mark as duplicate
                await tx.case.update({
                    where: { id: duplicateCase.id },
                    data: {
                        isDuplicate: true,
                        originalCaseId: originalCaseId,
                        duplicateScore: 100, // Marked as duplicate by admin
                        duplicateReason: `Merged into case ${originalCaseId}`,
                        status: 'CLOSED',
                        internalNotes: duplicateCase.internalNotes
                            ? `${duplicateCase.internalNotes}\n\n[MERGED: This case was merged into ${originalCaseId} on ${new Date().toISOString()}]`
                            : `[MERGED: This case was merged into ${originalCaseId} on ${new Date().toISOString()}]`,
                    },
                });

                // Collect notes
                const notes = await tx.caseNote.findMany({
                    where: { caseId: duplicateCase.id },
                });
                mergedData.notes.push(...notes);

                // Collect documents (references)
                if (duplicateCase.documents) {
                    try {
                        const docs = JSON.parse(duplicateCase.documents);
                        mergedData.documents.push(...docs);
                    } catch (e) {
                        // Skip if invalid JSON
                    }
                }

                // Collect quotes (references)
                const quotes = await tx.quote.findMany({
                    where: { caseId: duplicateCase.id },
                });
                mergedData.quotes.push(...quotes.map((q) => q.id));

                // Create history entry for original case
                await tx.caseHistory.create({
                    data: {
                        caseId: originalCaseId,
                        action: 'CASE_MERGED',
                        details: `Merged duplicate case ${duplicateCase.id} into this case`,
                        performedBy: session.user?.id || 'system',
                    },
                });

                // Create history entry for duplicate case
                await tx.caseHistory.create({
                    data: {
                        caseId: duplicateCase.id,
                        action: 'CASE_MERGED',
                        details: `This case was merged into case ${originalCaseId}`,
                        performedBy: session.user?.id || 'system',
                    },
                });
            }

            // Merge notes into original case (if strategy allows)
            if (mergeStrategy === 'merge_all' && mergedData.notes.length > 0) {
                // Notes are already linked to cases, so we just ensure they're visible
                // The notes remain linked to their original cases for audit purposes
            }

            // Merge documents into original case
            if (mergedData.documents.length > 0) {
                const originalDocs = originalCase.documents
                    ? JSON.parse(originalCase.documents)
                    : [];
                const mergedDocs = [...originalDocs, ...mergedData.documents];

                await tx.case.update({
                    where: { id: originalCaseId },
                    data: {
                        documents: JSON.stringify(mergedDocs),
                    },
                });
            }

            // Update original case notes
            const mergeNote = `[DUPLICATE MERGE] Merged ${duplicateCases.length} duplicate case(s): ${duplicateCaseIds.join(', ')} on ${new Date().toISOString()}`;
            const updatedNotes = originalCase.internalNotes
                ? `${originalCase.internalNotes}\n\n${mergeNote}`
                : mergeNote;

            await tx.case.update({
                where: { id: originalCaseId },
                data: {
                    internalNotes: updatedNotes,
                },
            });

            return {
                originalCaseId,
                mergedCases: duplicateCaseIds,
                mergedCount: duplicateCases.length,
            };
        });

        return NextResponse.json({
            success: true,
            message: `Successfully merged ${duplicateCases.length} duplicate case(s) into case ${originalCaseId}`,
            data: result,
        });
    } catch (error) {
        console.error('Error merging cases:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

