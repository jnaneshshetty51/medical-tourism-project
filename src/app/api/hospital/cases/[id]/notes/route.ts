import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';

// GET /api/hospital/cases/[id]/notes
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        const notes = await prisma.caseNote.findMany({
            where: { caseId },
            orderBy: { createdAt: 'desc' },
        });

        // Fetch author information separately
        const notesWithAuthors = await Promise.all(
            notes.map(async (note) => {
                const author = await prisma.user.findUnique({
                    where: { id: note.authorId },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                });
                return {
                    ...note,
                    author: author || { id: note.authorId, name: null, email: null },
                };
            })
        );

        return NextResponse.json({ notes: notesWithAuthors });
    } catch (error: any) {
        console.error('Error fetching case notes:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}

// POST /api/hospital/cases/[id]/notes
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        const body = await request.json();
        const { content } = body;

        if (!content || !content.trim()) {
            return NextResponse.json({ error: 'Content is required' }, { status: 400 });
        }

        const note = await prisma.caseNote.create({
            data: {
                caseId,
                content: content.trim(),
                authorId: session?.user?.id || 'HOSPITAL',
            },
        });

        // Fetch author information
        const author = await prisma.user.findUnique({
            where: { id: note.authorId },
            select: {
                id: true,
                name: true,
                email: true,
            },
        });

        return NextResponse.json(
            {
                note: {
                    ...note,
                    author: author || { id: note.authorId, name: null, email: null },
                },
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Error creating case note:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
