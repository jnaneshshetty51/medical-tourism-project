import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET comments/notes for a case
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // Verify the case belongs to the logged-in patient
        const caseData = await prisma.case.findUnique({
            where: { id },
            select: { patientId: true },
        });

        if (!caseData) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseData.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Get all notes (both admin and patient notes)
        const notes = await prisma.caseNote.findMany({
            where: { caseId: id },
            orderBy: { createdAt: 'desc' },
            include: {
                case: {
                    select: {
                        patient: {
                            select: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        return NextResponse.json({ notes });
    } catch (error) {
        console.error('Error fetching comments:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST add a comment/question to a case
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { content } = await request.json();

        if (!content || !content.trim()) {
            return NextResponse.json(
                { error: 'Content is required' },
                { status: 400 }
            );
        }

        // Verify the case belongs to the logged-in patient
        const caseData = await prisma.case.findUnique({
            where: { id },
            select: { patientId: true },
        });

        if (!caseData) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        if (caseData.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Create note
        const note = await prisma.caseNote.create({
            data: {
                caseId: id,
                content: content.trim(),
                authorId: session.user.id,
            },
        });

        // Create history entry
        await prisma.caseHistory.create({
            data: {
                caseId: id,
                action: 'NOTE_ADDED',
                details: 'Patient added a comment/question',
                performedBy: session.user.id,
            },
        });

        return NextResponse.json({ note }, { status: 201 });
    } catch (error) {
        console.error('Error adding comment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

