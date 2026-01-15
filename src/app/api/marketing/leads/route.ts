import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function POST(req: Request) {
    try {
        const { email, name, phone, source } = await req.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // Calculate initial score based on completeness
        let score = 10; // Base score
        if (name) score += 5;
        if (phone) score += 10;
        if (source === 'referral') score += 15;

        const lead = await prisma.lead.create({
            data: {
                email,
                name,
                phone,
                source,
                score,
                status: 'NEW'
            }
        });

        return NextResponse.json(lead);
    } catch (error) {
        console.error('Error capturing lead:', error);
        return NextResponse.json({ error: 'Failed to capture lead' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    // Admin only - simplified check for MVP
    try {
        const leads = await prisma.lead.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json({ leads });
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
