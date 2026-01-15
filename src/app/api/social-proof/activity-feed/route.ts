import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '10');
        const resourceType = searchParams.get('resourceType');
        const resourceId = searchParams.get('resourceId');

        // Get recent activity events
        const activities = await prisma.activityEvent.findMany({
            where: {
                isPublic: true,
                ...(resourceType ? { resourceType } : {}),
                ...(resourceId ? { resourceId } : {}),
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gte: new Date() } }
                ]
            },
            orderBy: [
                { priority: 'desc' },
                { createdAt: 'desc' }
            ],
            take: limit
        });

        // If not enough activities, generate some recent ones from cases
        if (activities.length < limit) {
            const recentCases = await prisma.case.findMany({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                    }
                },
                include: {
                    patient: {
                        select: {
                            name: true,
                            country: true
                        }
                    }
                },
                orderBy: {
                    createdAt: 'desc'
                },
                take: limit - activities.length
            });

            const generatedActivities = recentCases.map(c => {
                const firstName = c.patient.name?.split(' ')[0] || 'Someone';
                const country = c.patient.country || 'Unknown';
                
                return {
                    id: c.id,
                    eventType: 'BOOKING',
                    displayName: `${firstName} from ${country}`,
                    userCountry: country,
                    description: c.treatmentType ? `just requested a quote for ${c.treatmentType}` : 'just contacted us',
                    createdAt: c.createdAt,
                    resourceType: 'TREATMENT',
                    resourceId: c.treatmentType,
                    resourceName: c.treatmentType
                };
            });

            return NextResponse.json([...activities, ...generatedActivities]);
        }

        return NextResponse.json(activities);
    } catch (error) {
        console.error('Error fetching activity feed:', error);
        return NextResponse.json(
            { error: 'Failed to fetch activity feed' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            eventType,
            resourceType,
            resourceId,
            resourceName,
            displayName,
            userCountry,
            description,
            priority = 0,
            expiresInHours = 24
        } = body;

        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + expiresInHours);

        const activity = await prisma.activityEvent.create({
            data: {
                eventType,
                resourceType,
                resourceId,
                resourceName,
                displayName,
                userCountry,
                description,
                priority,
                expiresAt,
                isPublic: true
            }
        });

        return NextResponse.json(activity);
    } catch (error) {
        console.error('Error creating activity event:', error);
        return NextResponse.json(
            { error: 'Failed to create activity event' },
            { status: 500 }
        );
    }
}












