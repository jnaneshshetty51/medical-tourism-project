import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET all notifications for the patient
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const read = searchParams.get('read'); // 'true', 'false', or null for all
        const type = searchParams.get('type'); // Filter by notification type
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        const where: any = {
            userId: session.user.id,
        };

        if (read !== null) {
            where.read = read === 'true';
        }

        if (type) {
            where.type = type;
        }

        const [notifications, total, unreadCount] = await Promise.all([
            prisma.notification.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset,
            }),
            prisma.notification.count({ where }),
            prisma.notification.count({
                where: {
                    userId: session.user.id,
                    read: false,
                },
            }),
        ]);

        return NextResponse.json({
            notifications,
            total,
            unreadCount,
            hasMore: offset + notifications.length < total,
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return NextResponse.json(
            { error: 'Failed to fetch notifications' },
            { status: 500 }
        );
    }
}

// PATCH mark notifications as read/unread
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { notificationIds, read } = await request.json();

        if (!Array.isArray(notificationIds) || typeof read !== 'boolean') {
            return NextResponse.json(
                { error: 'Invalid request body' },
                { status: 400 }
            );
        }

        await prisma.notification.updateMany({
            where: {
                id: { in: notificationIds },
                userId: session.user.id, // Ensure user can only update their own notifications
            },
            data: { read },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating notifications:', error);
        return NextResponse.json(
            { error: 'Failed to update notifications' },
            { status: 500 }
        );
    }
}

// DELETE notifications
export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const notificationIds = searchParams.get('ids');

        if (notificationIds) {
            const ids = notificationIds.split(',');
            await prisma.notification.deleteMany({
                where: {
                    id: { in: ids },
                    userId: session.user.id,
                },
            });
        } else {
            // Delete all read notifications
            await prisma.notification.deleteMany({
                where: {
                    userId: session.user.id,
                    read: true,
                },
            });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting notifications:', error);
        return NextResponse.json(
            { error: 'Failed to delete notifications' },
            { status: 500 }
        );
    }
}

