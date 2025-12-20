import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logCaseHistory } from '@/lib/notifications';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: caseId } = await params;
        const body = await request.json();
        const { type, targetId, action, reason } = body;
        // type: 'ASSIGNMENT' | 'QUOTE'
        // action: 'APPROVE' | 'REJECT' | 'REVISE'

        if (!type || !targetId || !action) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        if (type === 'ASSIGNMENT') {
            const status = action === 'APPROVE' ? 'APPROVED' : action === 'REVISE' ? 'REVISION_REQUESTED' : 'REJECTED';
            const updated = await prisma.caseHospitalAssignment.update({
                where: { id: targetId },
                data: { status } as any,
                include: { hospital: true }
            });

            await logCaseHistory(
                caseId,
                `ASSIGNMENT_${status}`,
                `Clinical response from ${updated.hospital.name} was ${status.toLowerCase()}${reason ? `: ${reason}` : ''}`,
                'Internal Admin'
            );

            return NextResponse.json({ success: true, assignment: updated });
        } else if (type === 'QUOTE') {
            const moderationStatus = action === 'APPROVE' ? 'APPROVED' : action === 'REVISE' ? 'REVISION_REQUESTED' : 'REJECTED';
            const updated = await prisma.quote.update({
                where: { id: targetId },
                data: { moderationStatus } as any,
                include: {
                    hospital: {
                        select: { name: true },
                    },
                    case: {
                        select: {
                            patientId: true,
                            treatmentType: true,
                        },
                    },
                },
            });

        await logCaseHistory(
            caseId,
            `QUOTE_MODERATION_${moderationStatus}`,
            `Quote for ${updated.procedureName} from ${updated.hospital?.name || 'Hospital'} was ${moderationStatus.toLowerCase()}${reason ? `: ${reason}` : ''}`,
            'Internal Admin'
        );

        // Send notification to hospital if approved or rejected
        if (action === 'APPROVE' || action === 'REJECT') {
            try {
                const { notifyAdminQuoteAction } = await import('@/lib/notificationService');

                // Notify all hospital team members
                if (updated.hospital?.team) {
                    for (const member of updated.hospital.team) {
                        await notifyAdminQuoteAction(
                            updated.id,
                            member.userId,
                            action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
                            reason
                        );
                    }
                }
            } catch (notifError) {
                console.error('Error sending moderation notification:', notifError);
            }
        }

        // Notify patient when quote is approved and shared
        if (action === 'APPROVE' && updated.case?.patientId) {
            try {
                const { createNotification } = await import('@/lib/notificationService');
                await createNotification({
                    userId: updated.case.patientId,
                    type: 'QUOTE',
                    title: '💰 New Quote Available',
                    message: `A quote for ${updated.procedureName}${updated.hospital?.name ? ` from ${updated.hospital.name}` : ''} has been approved and is now available for review.`,
                    link: `/patient/cases/${caseId}`,
                    priority: 'HIGH',
                    category: 'QUOTE_UPDATE',
                    metadata: {
                        quoteId: updated.id,
                        caseId,
                        hospitalId: updated.hospitalId,
                        action: 'approved',
                    },
                });
            } catch (notifError) {
                console.error('Error creating patient notification:', notifError);
            }
        }

        return NextResponse.json({ success: true, quote: updated });
    }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
} catch (error) {
    console.error('Error in moderation API', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
}
