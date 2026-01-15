import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const resourceType = searchParams.get('resourceType') || 'GLOBAL';
        const resourceId = searchParams.get('resourceId');

        const badges = await prisma.trustBadge.findMany({
            where: {
                isActive: true,
                OR: [
                    { resourceType: 'GLOBAL' },
                    ...(resourceType && resourceId ? [{
                        resourceType,
                        resourceId
                    }] : [])
                ]
            },
            orderBy: {
                displayOrder: 'asc'
            }
        });

        return NextResponse.json(badges);
    } catch (error) {
        console.error('Error fetching trust badges:', error);
        return NextResponse.json(
            { error: 'Failed to fetch trust badges' },
            { status: 500 }
        );
    }
}












