import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT /api/hospital/team/tasks/[id] - Update task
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

    const {
      status,
      description,
      priority,
      dueDate,
      checklist,
      comments,
      watchers,
      tags,
    } = data;

    const updates: any = {};

    if (status !== undefined) {
      updates.status = status;
      if (status === 'COMPLETED') {
        updates.completedAt = new Date();
      }
    }
    if (description !== undefined) updates.description = description;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate ? new Date(dueDate) : null;
    if (checklist !== undefined) updates.checklist = JSON.stringify(checklist);
    if (comments !== undefined) updates.comments = JSON.stringify(comments);
    if (watchers !== undefined) updates.watchers = JSON.stringify(watchers);
    if (tags !== undefined) updates.tags = JSON.stringify(tags);

    const task = await prisma.teamTask.update({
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

    // Notify if completed
    if (status === 'COMPLETED') {
      await prisma.notification.create({
        data: {
          userId: task.assignedBy,
          type: 'TASK',
          title: '✓ Task Completed',
          message: `${session.user.name} completed: ${task.title}`,
          link: '/hospital/team/collaboration?tab=tasks',
          priority: 'NORMAL',
          category: 'TEAM',
        },
      });
    }

    return NextResponse.json({ task });
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
  }
}

// DELETE /api/hospital/team/tasks/[id] - Delete task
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

    await prisma.teamTask.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}

