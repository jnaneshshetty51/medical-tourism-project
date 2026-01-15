import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT /api/hospital/team/notes/[id] - Update note (pin, react, mark as read)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const data = await request.json();

    const { action, isPinned, reaction, content } = data;

    const note = await prisma.internalNote.findUnique({
      where: { id },
    });

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    let updates: any = {};

    // Handle different actions
    if (action === 'pin') {
      updates.isPinned = isPinned !== undefined ? isPinned : !note.isPinned;
    } else if (action === 'react') {
      const reactions = note.reactions ? JSON.parse(note.reactions) : {};
      reactions[session.user.id] = reaction;
      updates.reactions = JSON.stringify(reactions);
    } else if (action === 'read') {
      const readBy = note.readBy ? JSON.parse(note.readBy) : [];
      if (!readBy.includes(session.user.id)) {
        readBy.push(session.user.id);
        updates.readBy = JSON.stringify(readBy);
      }
    } else if (action === 'edit') {
      if (note.authorId !== session.user.id) {
        return NextResponse.json({ error: 'Unauthorized to edit' }, { status: 403 });
      }
      updates.content = content;
    }

    const updated = await prisma.internalNote.update({
      where: { id },
      data: updates,
      include: {
        case: {
          select: {
            id: true,
            patient: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ note: updated });
  } catch (error) {
    console.error('Error updating note:', error);
    return NextResponse.json({ error: 'Failed to update note' }, { status: 500 });
  }
}

// DELETE /api/hospital/team/notes/[id] - Delete note
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const note = await prisma.internalNote.findUnique({
      where: { id },
    });

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    // Only author can delete
    if (note.authorId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized to delete' }, { status: 403 });
    }

    await prisma.internalNote.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting note:', error);
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
  }
}

