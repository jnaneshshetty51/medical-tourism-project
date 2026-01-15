import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/team/tasks - Get team tasks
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
    const status = searchParams.get('status');
    const assignedTo = searchParams.get('assignedTo');
    const caseId = searchParams.get('caseId');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (status) where.status = status;
    if (assignedTo) where.assignedTo = assignedTo;
    if (caseId) where.caseId = caseId;

    const tasks = await prisma.teamTask.findMany({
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
      },
      orderBy: [
        { priority: 'desc' },
        { dueDate: 'asc' },
      ],
    });

    // Parse JSON fields
    const tasksWithParsed = tasks.map((task) => ({
      ...task,
      watchers: task.watchers ? JSON.parse(task.watchers) : [],
      comments: task.comments ? JSON.parse(task.comments) : [],
      checklist: task.checklist ? JSON.parse(task.checklist) : [],
      tags: task.tags ? JSON.parse(task.tags) : [],
      attachments: task.attachments ? JSON.parse(task.attachments) : [],
    }));

    return NextResponse.json({ tasks: tasksWithParsed });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

// POST /api/hospital/team/tasks - Create team task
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
      title,
      description,
      assignedTo,
      caseId,
      priority,
      dueDate,
      checklist,
      tags,
      watchers,
    } = data;

    if (!title || !assignedTo) {
      return NextResponse.json(
        { error: 'Title and assignedTo are required' },
        { status: 400 }
      );
    }

    const task = await prisma.teamTask.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        caseId: caseId || null,
        title,
        description,
        assignedTo,
        assignedBy: session.user.id,
        priority: priority || 'NORMAL',
        dueDate: dueDate ? new Date(dueDate) : null,
        checklist: checklist ? JSON.stringify(checklist) : null,
        tags: tags ? JSON.stringify(tags) : null,
        watchers: watchers ? JSON.stringify(watchers) : null,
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

    // Create notification for assigned user
    await prisma.notification.create({
      data: {
        userId: assignedTo,
        type: 'TASK',
        title: '✅ Task Assigned',
        message: `${session.user.name} assigned you: ${title}`,
        link: '/hospital/team/collaboration?tab=tasks',
        priority: priority || 'NORMAL',
        category: 'TEAM',
      },
    });

    // Create team activity
    await prisma.teamActivity.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        activityType: 'TASK_ASSIGNED',
        title: 'Task Assigned',
        description: title,
        caseId: caseId || null,
        taskId: task.id,
        performedBy: session.user.id,
        targetUser: assignedTo,
      },
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}

