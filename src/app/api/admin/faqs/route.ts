import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const faqs = await prisma.fAQ.findMany({
            orderBy: { priority: 'asc' },
        });

        return NextResponse.json({ faqs });
    } catch (error) {
        console.error('Error fetching FAQs:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { question, answer, category, priority, showOnHome, showOnFaq, treatmentId } = body;

        if (!question || !answer) {
            return NextResponse.json({ error: 'Question and Answer are required' }, { status: 400 });
        }

        const faq = await prisma.fAQ.create({
            data: {
                question,
                answer,
                category,
                priority: priority ? parseInt(priority) : 0,
                showOnHome: showOnHome || false,
                showOnFaq: showOnFaq !== false,
                treatmentId: treatmentId || null,
            },
        });

        return NextResponse.json({ faq });
    } catch (error) {
        console.error('Error creating FAQ:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
