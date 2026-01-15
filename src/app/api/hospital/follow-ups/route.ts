import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/follow-ups - List follow-up tasks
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
    const overdue = searchParams.get('overdue');

    const where: any = { hospitalId: hospitalUser.hospitalId };
    
    if (status) where.status = status;
    if (assignedTo) where.assignedTo = assignedTo;
    
    if (overdue === 'true') {
      where.dueDate = { lt: new Date() };
      where.status = { in: ['PENDING', 'IN_PROGRESS'] };
    }

    const tasks = await prisma.followUpTask.findMany({
      where,
      include: {
        lead: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
            temperature: true,
          },
        },
        case: {
          select: {
            id: true,
            patient: {
              select: {
                name: true,
                email: true,
              },
            },
            status: true,
          },
        },
      },
      orderBy: [
        { status: 'asc' },
        { dueDate: 'asc' },
      ],
    });

    // Check for overdue and update status
    const now = new Date();
    const tasksWithStatus = tasks.map((task) => {
      let taskStatus = task.status;
      if (
        task.dueDate < now &&
        (task.status === 'PENDING' || task.status === 'IN_PROGRESS')
      ) {
        taskStatus = 'OVERDUE';
      }
      return {
        ...task,
        status: taskStatus,
        isOverdue: task.dueDate < now && task.status !== 'COMPLETED',
      };
    });

    return NextResponse.json({ tasks: tasksWithStatus });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

// POST /api/hospital/follow-ups - Create follow-up task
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
      leadId,
      caseId,
      title,
      description,
      type,
      assignedTo,
      dueDate,
      priority,
    } = data;

    if (!title || !type || !assignedTo || !dueDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!leadId && !caseId) {
      return NextResponse.json(
        { error: 'Either leadId or caseId is required' },
        { status: 400 }
      );
    }

    const task = await prisma.followUpTask.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        leadId,
        caseId,
        title,
        description,
        type,
        assignedTo,
        assignedBy: session.user.id,
        dueDate: new Date(dueDate),
        priority: priority || 'MEDIUM',
      },
      include: {
        lead: true,
        case: true,
      },
    });

    // Create activity if lead-related
    if (leadId) {
      await prisma.leadActivity.create({
        data: {
          leadId,
          type: 'NOTE_ADDED',
          description: `Follow-up task created: ${title}`,
          performedBy: session.user.id,
        },
      });

      // Update lead's next follow-up date
      await prisma.hospitalLead.update({
        where: { id: leadId },
        data: {
          nextFollowUpAt: new Date(dueDate),
        },
      });
    }

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}

