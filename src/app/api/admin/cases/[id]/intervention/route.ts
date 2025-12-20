import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { logAudit } from '@/lib/audit';
import { logCaseHistory } from '@/lib/notifications';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const body = await request.json();
        const {
            action, // 'PAUSE_COMM', 'RESUME_COMM', 'OPEN_DISPUTE', 'RESOLVE_DISPUTE', 'REASSIGN_HOSPITAL', 'REMOVE_DOCTOR'
            category,
            notes,
            targetId // e.g., assignmentId
        } = body;

        const currentCase = await prisma.case.findUnique({
            where: { id: caseId }
        });

        if (!currentCase) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        let updateData: any = {};
        let auditDetails: any = { previous: {}, current: {}, notes };

        switch (action) {
            case 'PAUSE_COMM':
                updateData.isCommunicationPaused = true;
                break;
            case 'RESUME_COMM':
                updateData.isCommunicationPaused = false;
                break;
            case 'OPEN_DISPUTE':
                updateData.disputeStatus = 'OPEN';
                updateData.disputeCategory = category;
                updateData.disputeNotes = notes;
                break;
            case 'RESOLVE_DISPUTE':
                updateData.disputeStatus = 'RESOLVED';
                updateData.disputeNotes = notes;
                break;
            case 'REMOVE_HOSPITAL':
                if (!targetId) return NextResponse.json({ error: 'Target ID required' }, { status: 400 });
                await prisma.caseHospitalAssignment.delete({ where: { id: targetId } });
                await logAudit(session.user.id, 'REMOVE_HOSPITAL', 'CaseHospitalAssignment', targetId, { caseId, notes });
                await logCaseHistory(caseId, 'ADMIN_INTERVENTION', `Hospital assignment removed by Admin. Reason: ${notes || 'Not specified'}`, session.user.email!);
                return NextResponse.json({ success: true });

            case 'REMOVE_DOCTOR':
                if (!targetId) return NextResponse.json({ error: 'Target ID required' }, { status: 400 });
                await prisma.caseAssignment.delete({ where: { id: targetId } });
                await logAudit(session.user.id, 'REMOVE_DOCTOR', 'CaseAssignment', targetId, { caseId, notes });
                await logCaseHistory(caseId, 'ADMIN_INTERVENTION', `Doctor assignment removed by Admin. Reason: ${notes || 'Not specified'}`, session.user.email!);
                return NextResponse.json({ success: true });

            default:
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        const updatedCase = await prisma.case.update({
            where: { id: caseId },
            data: updateData
        });

        // Audit Log
        await logAudit(session.user.id, action, 'Case', caseId, {
            ...auditDetails,
            current: updateData
        });

        // Case History
        await logCaseHistory(
            caseId,
            'ADMIN_INTERVENTION',
            `Admin action: ${action}. ${notes || ''}`,
            session.user.email || session.user.id
        );

        return NextResponse.json({ success: true, case: updatedCase });
    } catch (error: any) {
        console.error('Error in Admin Intervention API:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
    }
}
