import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { headers } from 'next/headers';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            pageType,
            resourceId,
            resourceSlug,
            sessionId,
            duration
        } = body;

        const headersList = await headers();
        const ipAddress = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'unknown';
        const userAgent = headersList.get('user-agent') || 'unknown';
        const referer = headersList.get('referer');

        // Extract UTM parameters if present
        const url = new URL(referer || request.url);
        const utmSource = url.searchParams.get('utm_source');
        const utmMedium = url.searchParams.get('utm_medium');
        const utmCampaign = url.searchParams.get('utm_campaign');

        const pageView = await prisma.pageView.create({
            data: {
                pageType,
                resourceId,
                resourceSlug,
                sessionId,
                duration,
                ipAddress,
                userAgent,
                referrer: referer,
                utmSource,
                utmMedium,
                utmCampaign
            }
        });

        return NextResponse.json({ success: true, id: pageView.id });
    } catch (error) {
        console.error('Error recording page view:', error);
        return NextResponse.json(
            { error: 'Failed to record page view' },
            { status: 500 }
        );
    }
}












