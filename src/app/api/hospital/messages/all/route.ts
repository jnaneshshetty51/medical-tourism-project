import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * GET - Fetch all messages/conversations for hospital across all assigned cases
 */
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const search = searchParams.get('search') || '';
        const caseId = searchParams.get('caseId') || '';
        const dateFrom = searchParams.get('dateFrom') || '';
        const dateTo = searchParams.get('dateTo') || '';

        // Get all cases assigned to this hospital
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: {
                hospitalId: hospitalUser.hospitalId,
            },
            select: { caseId: true },
        });

        const caseIds = assignments.map(a => a.caseId);

        if (caseIds.length === 0) {
            return NextResponse.json({ conversations: [], total: 0 });
        }

        // Build where clause
        const where: any = {
            caseId: { in: caseIds },
        };

        if (caseId) {
            where.caseId = caseId;
        }

        if (search) {
            // Search in message content, sender name/email, and case treatment type
            where.OR = [
                { content: { contains: search } },
                { sender: { name: { contains: search } } },
                { sender: { email: { contains: search } } },
                { case: { treatmentType: { contains: search } } },
            ];
        }

        if (dateFrom || dateTo) {
            where.createdAt = {};
            if (dateFrom) {
                where.createdAt.gte = new Date(dateFrom);
            }
            if (dateTo) {
                where.createdAt.lte = new Date(dateTo);
            }
        }

        // Get all messages
        const messages = await prisma.message.findMany({
            where,
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Group messages by case for conversation view
        const conversationsMap = new Map<string, {
            caseId: string;
            case: any;
            lastMessage: any;
            messageCount: number;
            unreadCount: number;
            participants: Set<string>;
        }>();

        messages.forEach(message => {
            const key = message.caseId;
            if (!conversationsMap.has(key)) {
                conversationsMap.set(key, {
                    caseId: key,
                    case: message.case,
                    lastMessage: message,
                    messageCount: 0,
                    unreadCount: 0,
                    participants: new Set(),
                });
            }

            const conversation = conversationsMap.get(key)!;
            conversation.messageCount++;
            if (!message.isRead && message.senderId !== session.user.id) {
                conversation.unreadCount++;
            }
            conversation.participants.add(message.sender.name || message.sender.email || '');
            
            // Update last message if this one is newer
            if (new Date(message.createdAt) > new Date(conversation.lastMessage.createdAt)) {
                conversation.lastMessage = message;
            }
        });

        const conversations = Array.from(conversationsMap.values()).map(conv => ({
            caseId: conv.caseId,
            case: conv.case,
            lastMessage: {
                id: conv.lastMessage.id,
                content: conv.lastMessage.content,
                sender: conv.lastMessage.sender,
                createdAt: conv.lastMessage.createdAt,
                isRead: conv.lastMessage.isRead,
                attachments: conv.lastMessage.attachments,
            },
            messageCount: conv.messageCount,
            unreadCount: conv.unreadCount,
            participants: Array.from(conv.participants),
        }));

        return NextResponse.json({
            conversations,
            total: conversations.length,
        });
    } catch (error) {
        console.error('Error fetching hospital messages:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

