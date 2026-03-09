import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

/**
 * PATCH /api/hospital/cases/[id]/checklist/[itemId]/complete
 * Marks a single checklist item as completed within the case admissionGuide.
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string; itemId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId, itemId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        // Fetch the current admissionGuide field
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            select: { admissionGuide: true },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        // Parse existing admissionGuide or start with an empty structure
        let guide: Record<string, any> = {};
        if (caseRecord.admissionGuide) {
            try {
                guide = JSON.parse(caseRecord.admissionGuide as string);
            } catch {
                guide = {};
            }
        }

        // Ensure a checklist array exists in the guide
        if (!Array.isArray(guide.checklist)) {
            guide.checklist = [];
        }

        // Find the item and mark it completed; append if not found
        const existingIndex = guide.checklist.findIndex(
            (item: any) => item.id === itemId
        );

        if (existingIndex !== -1) {
            guide.checklist[existingIndex] = {
                ...guide.checklist[existingIndex],
                completed: true,
                completedAt: new Date().toISOString(),
            };
        } else {
            guide.checklist.push({
                id: itemId,
                completed: true,
                completedAt: new Date().toISOString(),
            });
        }

        // Persist the updated guide
        await prisma.case.update({
            where: { id: caseId },
            data: { admissionGuide: JSON.stringify(guide) },
        });

        // Log case history
        await logCaseHistory(
            caseId,
            'CHECKLIST_ITEM_COMPLETED',
            `Checklist item ${itemId} marked as completed`,
            session?.user?.email || 'HOSPITAL'
        );

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error completing checklist item:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
