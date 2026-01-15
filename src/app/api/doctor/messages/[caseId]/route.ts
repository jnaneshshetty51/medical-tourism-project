import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/messages/[caseId]
 * Get messages for a specific case
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Verify doctor is assigned to this case
        const assignment = await prisma.caseAssignment.findFirst({
            where: { caseId, doctorId: doctor.id },
        });

        if (!assignment) {
            return NextResponse.json(
                { error: 'Access denied or assignment not found' },
                { status: 403 }
            );
        }

        // Get messages
        const messages = await prisma.message.findMany({
            where: { caseId },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
                parent: {
                    select: {
                        id: true,
                        content: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });

        // Mark messages as read for the current user (except their own messages)
        if (session.user?.id) {
            const unreadMessageIds = messages
                .filter((msg) => msg.senderId !== session.user?.id && !msg.isRead)
                .map((msg) => msg.id);

            if (unreadMessageIds.length > 0) {
                await prisma.message.updateMany({
                    where: {
                        id: { in: unreadMessageIds },
                        caseId,
                    },
                    data: { isRead: true },
                });

                // Update local messages array
                messages.forEach((msg) => {
                    if (unreadMessageIds.includes(msg.id)) {
                        msg.isRead = true;
                    }
                });
            }
        }

        return NextResponse.json({ messages });
    } catch (error) {
        console.error('Error fetching doctor messages:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/doctor/messages/[caseId]/read
 * Mark messages as read
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ caseId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId } = await params;
        const body = await request.json();
        const { messageIds } = body;

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Verify doctor is assigned to this case
        const assignment = await prisma.caseAssignment.findFirst({
            where: { caseId, doctorId: doctor.id },
        });

        if (!assignment) {
            return NextResponse.json(
                { error: 'Access denied or assignment not found' },
                { status: 403 }
            );
        }

        // Mark messages as read
        const where: any = {
            caseId,
            senderId: { not: session.user.id }, // Don't mark own messages
            isRead: false,
        };

        if (messageIds && Array.isArray(messageIds) && messageIds.length > 0) {
            where.id = { in: messageIds };
        }

        await prisma.message.updateMany({
            where,
            data: { isRead: true },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error marking messages as read:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
