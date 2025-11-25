import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { caseId, period = 'daily' } = body; // daily, weekly

        if (!caseId) {
            return NextResponse.json({ error: 'Case ID is required' }, { status: 400 });
        }

        // Verify access
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                patient: {
                    include: {
                        user: {
                            select: { name: true, email: true },
                        },
                    },
                },
                assignedTo: {
                    select: { name: true, email: true },
                },
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseRecord.patientId !== session.user.id && caseRecord.assignedToId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Calculate date range
        const now = new Date();
        const startDate = new Date();
        if (period === 'daily') {
            startDate.setDate(now.getDate() - 1);
        } else if (period === 'weekly') {
            startDate.setDate(now.getDate() - 7);
        }

        // Fetch messages in the period
        const messages = await prisma.message.findMany({
            where: {
                caseId,
                createdAt: {
                    gte: startDate,
                },
            },
            include: {
                sender: { select: { name: true, role: true } },
            },
            orderBy: { createdAt: 'asc' },
        });

        // Generate email summary
        const user = caseRecord.patientId === session.user.id
            ? caseRecord.patient?.user
            : caseRecord.assignedTo;

        if (!user?.email) {
            return NextResponse.json({ error: 'User email not found' }, { status: 400 });
        }

        const messageCount = messages.length;
        const unreadCount = messages.filter((m) => !m.isRead && m.senderId !== session.user.id).length;

        const emailHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                    .message-item { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #0284C7; }
                    .message-header { font-weight: bold; color: #0284C7; margin-bottom: 5px; }
                    .message-time { font-size: 12px; color: #6b7280; }
                    .stats { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                    .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Message Summary - ${period === 'daily' ? 'Last 24 Hours' : 'Last 7 Days'}</h1>
                    </div>
                    <div class="content">
                        <p>Dear ${user.name},</p>
                        <p>Here's a summary of messages in case ${caseId.slice(0, 8)}:</p>
                        
                        <div class="stats">
                            <p><strong>Total Messages:</strong> ${messageCount}</p>
                            <p><strong>Unread Messages:</strong> ${unreadCount}</p>
                        </div>

                        ${messages.length > 0 ? `
                            <h3>Recent Messages:</h3>
                            ${messages.slice(-10).map((msg) => `
                                <div class="message-item">
                                    <div class="message-header">${msg.sender.name || 'Unknown'} (${msg.sender.role})</div>
                                    <div class="message-time">${new Date(msg.createdAt).toLocaleString()}</div>
                                    <p>${msg.content.substring(0, 200)}${msg.content.length > 200 ? '...' : ''}</p>
                                </div>
                            `).join('')}
                        ` : '<p>No messages in this period.</p>'}

                        <p style="text-align: center;">
                            <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/messages?caseId=${caseId}" class="button">View All Messages</a>
                        </p>
                    </div>
                    <div class="footer">
                        <p>This is an automated email summary. You can disable these in your account settings.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        await sendEmail(
            user.email,
            `Message Summary - Case ${caseId.slice(0, 8)} (${period === 'daily' ? 'Daily' : 'Weekly'})`,
            emailHtml
        );

        return NextResponse.json({
            success: true,
            messageCount,
            unreadCount,
            summarySent: true,
        });
    } catch (error) {
        console.error('Error sending message summary:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

