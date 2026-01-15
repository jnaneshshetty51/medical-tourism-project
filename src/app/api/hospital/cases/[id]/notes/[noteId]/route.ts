import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';

// PATCH /api/hospital/cases/[id]/notes/[noteId]
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string; noteId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId, noteId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        const body = await request.json();
        const { content } = body;

        if (!content || !content.trim()) {
            return NextResponse.json({ error: 'Content is required' }, { status: 400 });
        }

        // Verify note belongs to this case
        const existingNote = await prisma.caseNote.findFirst({
            where: {
                id: noteId,
                caseId,
            },
        });

        if (!existingNote) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        // Only allow author to update
        if (existingNote.authorId !== session?.user?.id) {
            return NextResponse.json(
                { error: 'You can only update your own notes' },
                { status: 403 }
            );
        }

        const note = await prisma.caseNote.update({
            where: { id: noteId },
            data: {
                content: content.trim(),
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

        return NextResponse.json({
            note: {
                ...note,
                author: author || { id: note.authorId, name: null, email: null },
            },
        });
    } catch (error: any) {
        console.error('Error updating case note:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}

// DELETE /api/hospital/cases/[id]/notes/[noteId]
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string; noteId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId, noteId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        // Verify note belongs to this case
        const note = await prisma.caseNote.findFirst({
            where: {
                id: noteId,
                caseId,
            },
        });

        if (!note) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        // Only allow author to delete
        if (note.authorId !== session?.user?.id) {
            return NextResponse.json(
                { error: 'You can only delete your own notes' },
                { status: 403 }
            );
        }

        await prisma.caseNote.delete({
            where: { id: noteId },
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting case note:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
