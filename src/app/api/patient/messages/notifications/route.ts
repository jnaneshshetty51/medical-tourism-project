import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const unreadMessages = await prisma.message.findMany({
            where: {
                case: { patientId: session.user.id },
                isRead: false,
                senderId: { not: session.user.id },
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        destinationCity: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        const grouped = unreadMessages.reduce<Record<string, {
            caseId: string;
            label: string;
            unreadCount: number;
            lastMessageAt: string;
        }>>((acc, message) => {
            const caseId = message.caseId;
            if (!acc[caseId]) {
                acc[caseId] = {
                    caseId,
                    label: `${message.case.treatmentType || 'Treatment'} • ${message.case.destinationCity || 'Destination'}`,
                    unreadCount: 0,
                    lastMessageAt: message.createdAt.toISOString(),
                };
            }
            acc[caseId].unreadCount += 1;
            if (new Date(message.createdAt) > new Date(acc[caseId].lastMessageAt)) {
                acc[caseId].lastMessageAt = message.createdAt.toISOString();
            }
            return acc;
        }, {});

        const response = {
            totalUnread: unreadMessages.length,
            cases: Object.values(grouped),
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error loading message notifications:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

