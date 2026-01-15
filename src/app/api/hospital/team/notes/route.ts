import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/team/notes - Get internal notes
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const caseId = searchParams.get('caseId');
    const noteType = searchParams.get('noteType');
    const isHandover = searchParams.get('isHandover');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (caseId) where.caseId = caseId;
    if (noteType) where.noteType = noteType;
    if (isHandover === 'true') where.isHandover = true;

    const notes = await prisma.internalNote.findMany({
      where,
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
        replies: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: [
        { isPinned: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    // Parse JSON fields
    const notesWithParsed = notes.map((note) => ({
      ...note,
      mentions: note.mentions ? JSON.parse(note.mentions) : [],
      attachments: note.attachments ? JSON.parse(note.attachments) : [],
      reactions: note.reactions ? JSON.parse(note.reactions) : {},
      readBy: note.readBy ? JSON.parse(note.readBy) : [],
      visibleToRoles: note.visibleToRoles ? JSON.parse(note.visibleToRoles) : null,
    }));

    return NextResponse.json({ notes: notesWithParsed });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

// POST /api/hospital/team/notes - Create internal note
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();

    const {
      content,
      caseId,
      noteType,
      priority,
      mentions,
      attachments,
      parentNoteId,
      isHandover,
      handoverTo,
      visibleToRoles,
    } = data;

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const note = await prisma.internalNote.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        caseId: caseId || null,
        content,
        noteType: noteType || 'GENERAL',
        priority: priority || 'NORMAL',
        mentions: mentions ? JSON.stringify(mentions) : null,
        attachments: attachments ? JSON.stringify(attachments) : null,
        parentNoteId: parentNoteId || null,
        isHandover: isHandover || false,
        handoverFrom: isHandover ? session.user.id : null,
        handoverTo: handoverTo || null,
        visibleToRoles: visibleToRoles ? JSON.stringify(visibleToRoles) : null,
        authorId: session.user.id,
      },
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

    // Create notifications for @mentioned users
    if (mentions && Array.isArray(mentions)) {
      for (const userId of mentions) {
        await prisma.notification.create({
          data: {
            userId,
            type: 'MENTION',
            title: '💬 You were mentioned',
            message: `${session.user.name} mentioned you in a note`,
            link: caseId
              ? `/hospital/cases/${caseId}`
              : '/hospital/team/collaboration',
            priority: priority || 'NORMAL',
            category: 'TEAM',
          },
        });
      }
    }

    // Create handover notification
    if (isHandover && handoverTo) {
      await prisma.notification.create({
        data: {
          userId: handoverTo,
          type: 'HANDOVER',
          title: '🔄 Case Handover',
          message: `${session.user.name} handed over a case to you`,
          link: `/hospital/cases/${caseId}`,
          priority: 'HIGH',
          category: 'TEAM',
        },
      });
    }

    // Create team activity
    await prisma.teamActivity.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        activityType: isHandover ? 'HANDOVER' : mentions ? 'MENTION' : 'NOTE_CREATED',
        title: isHandover ? 'Case Handed Over' : 'Internal Note Added',
        description: content.substring(0, 100),
        caseId: caseId || null,
        noteId: note.id,
        performedBy: session.user.id,
        targetUser: handoverTo || (mentions && mentions[0]) || null,
        metadata: JSON.stringify({ noteType, priority }),
      },
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}

