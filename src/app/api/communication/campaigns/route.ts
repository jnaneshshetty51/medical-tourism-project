import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const campaigns = await prisma.campaign.findMany({
            orderBy: { createdAt: 'desc' },
            include: { logs: true }
        });
        return NextResponse.json({ campaigns });
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { name, subject, content, targetRole, action, campaignId } = body;

        if (action === 'CREATE') {
            const campaign = await prisma.campaign.create({
                data: { name, subject, content, targetRole, status: 'DRAFT' }
            });
            return NextResponse.json(campaign);
        }

        if (action === 'SEND') {
            const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
            if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });

            // Fetch recipients
            const recipients = await prisma.user.findMany({
                where: campaign.targetRole === 'ALL' ? {} : { role: campaign.targetRole },
                select: { id: true, email: true, name: true }
            });

            // Send emails (in background ideally, but inline for MVP)
            let sentCount = 0;
            for (const recipient of recipients) {
                if (recipient.email) {
                    await sendEmail(recipient.email, campaign.subject, campaign.content);
                    await prisma.campaignLog.create({
                        data: {
                            campaignId: campaign.id,
                            recipientId: recipient.id,
                            recipientEmail: recipient.email,
                            status: 'SENT'
                        }
                    });
                    sentCount++;
                }
            }

            const updatedCampaign = await prisma.campaign.update({
                where: { id: campaignId },
                data: { status: 'SENT', sentAt: new Date() }
            });

            return NextResponse.json({ success: true, sentCount, campaign: updatedCampaign });
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch (error) {
        console.error('Campaign error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
