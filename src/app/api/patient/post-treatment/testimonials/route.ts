import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { caseId, title, story, mediaUrl, consentToPublish = false } = await request.json();

        if (!caseId || !title || !story) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const caseRecord = await prisma.case.findFirst({
            where: { id: caseId, patientId: session.user.id },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const testimonial = await prisma.patientTestimonial.create({
            data: {
                caseId,
                patientId: session.user.id,
                title,
                story,
                mediaUrl,
                consentToPublish,
                status: consentToPublish ? 'PENDING_REVIEW' : 'DRAFT',
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ testimonial });
    } catch (error) {
        console.error('Error creating testimonial:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id, title, story, mediaUrl, consentToPublish } = await request.json();

        if (!id) {
            return NextResponse.json({ error: 'Missing testimonial id' }, { status: 400 });
        }

        const testimonial = await prisma.patientTestimonial.findFirst({
            where: { id, patientId: session.user.id },
        });

        if (!testimonial) {
            return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 });
        }

        const updated = await prisma.patientTestimonial.update({
            where: { id },
            data: {
                title: title ?? testimonial.title,
                story: story ?? testimonial.story,
                mediaUrl: mediaUrl ?? testimonial.mediaUrl,
                consentToPublish: typeof consentToPublish === 'boolean' ? consentToPublish : testimonial.consentToPublish,
                status: typeof consentToPublish === 'boolean'
                    ? consentToPublish
                        ? 'PENDING_REVIEW'
                        : testimonial.status
                    : testimonial.status,
            },
            include: {
                case: {
                    select: { id: true, treatmentType: true, destinationCity: true },
                },
            },
        });

        return NextResponse.json({ testimonial: updated });
    } catch (error) {
        console.error('Error updating testimonial:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

