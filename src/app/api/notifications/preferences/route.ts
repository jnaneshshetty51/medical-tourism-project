import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user's notification preferences
        // For now, we'll store in user's JSON field or create a separate preferences table
        // Using a simple approach: store in user table or create preferences table
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { notificationPreferences: true },
        });

        // Default preferences
        const defaultPreferences = {
            email: true,
            sms: false,
            push: false,
            inApp: true,
            messageNotifications: true,
            appointmentNotifications: true,
            quoteNotifications: true,
            paymentNotifications: true,
            documentNotifications: true,
            caseNotifications: true,
        };

        let preferences = defaultPreferences;
        if (user?.notificationPreferences) {
            try {
                preferences = JSON.parse(user.notificationPreferences);
            } catch {
                preferences = defaultPreferences;
            }
        }

        return NextResponse.json({ preferences });
    } catch (error) {
        console.error('Error fetching notification preferences:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { preferences } = body;

        // Update user's notification preferences
        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                notificationPreferences: JSON.stringify(preferences),
            },
        });

        return NextResponse.json({ success: true, preferences });
    } catch (error) {
        console.error('Error saving notification preferences:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

