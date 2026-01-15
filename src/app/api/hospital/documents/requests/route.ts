import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/documents/requests - Get all document requests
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
    const priority = searchParams.get('priority');
    const caseId = searchParams.get('caseId');

    // Get all cases for this hospital
    const hospitalCases = await prisma.case.findMany({
      where: {
        hospitalAssignments: {
          some: { hospitalId: hospitalUser.hospitalId },
        },
      },
      select: { id: true },
    });

    const caseIds = hospitalCases.map((c) => c.id);

    const where: any = {
      caseId: { in: caseIds },
    };

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (caseId) where.caseId = caseId;

    const requests = await prisma.documentRequest.findMany({
      where,
      include: {
        case: {
          include: {
            patient: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        fulfilledDocument: true,
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    // Check for expiring documents and missing documents
    const now = new Date();
    const requestsWithAlerts = requests.map((req) => ({
      ...req,
      isExpiring:
        req.expiryDate && new Date(req.expiryDate) < new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      isOverdue:
        req.status === 'PENDING' &&
        new Date(req.createdAt).getTime() < now.getTime() - 7 * 24 * 60 * 60 * 1000,
    }));

    return NextResponse.json({ requests: requestsWithAlerts });
  } catch (error) {
    console.error('Error fetching document requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch document requests' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/documents/requests - Create document request(s)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { requests: requestsArray, caseId, single } = data;

    // Handle single request
    if (single) {
      const {
        documentType,
        description,
        priority,
        expiryDate,
        autoReminderEnabled,
        reminderFrequency,
      } = data;

      if (!caseId || !documentType) {
        return NextResponse.json(
          { error: 'Case ID and document type are required' },
          { status: 400 }
        );
      }

      // Get patient from case
      const caseRecord = await prisma.case.findUnique({
        where: { id: caseId },
        select: { patientId: true },
      });

      if (!caseRecord) {
        return NextResponse.json({ error: 'Case not found' }, { status: 404 });
      }

      const docRequest = await prisma.documentRequest.create({
        data: {
          caseId,
          requestedBy: session.user.id,
          requestedFrom: caseRecord.patientId,
          documentType,
          description,
          priority: priority || 'NORMAL',
          expiryDate: expiryDate ? new Date(expiryDate) : null,
          autoReminderEnabled: autoReminderEnabled !== false,
          reminderFrequency: reminderFrequency || 3,
        },
        include: {
          case: {
            include: {
              patient: true,
            },
          },
        },
      });

      // Create notification for patient
      await prisma.notification.create({
        data: {
          userId: caseRecord.patientId,
          type: 'DOCUMENT',
          title: 'Document Requested',
          message: `Please upload: ${documentType}`,
          link: `/patient/documents?caseId=${caseId}`,
          priority: priority || 'NORMAL',
          category: 'DOCUMENT',
        },
      });

      return NextResponse.json({ request: docRequest }, { status: 201 });
    }

    // Handle batch requests
    if (requestsArray && Array.isArray(requestsArray)) {
      const createdRequests = [];

      for (const req of requestsArray) {
        const caseRecord = await prisma.case.findUnique({
          where: { id: req.caseId },
          select: { patientId: true },
        });

        if (!caseRecord) continue;

        const docRequest = await prisma.documentRequest.create({
          data: {
            caseId: req.caseId,
            requestedBy: session.user.id,
            requestedFrom: caseRecord.patientId,
            documentType: req.documentType,
            description: req.description,
            priority: req.priority || 'NORMAL',
            expiryDate: req.expiryDate ? new Date(req.expiryDate) : null,
          },
        });

        createdRequests.push(docRequest);

        // Create notification
        await prisma.notification.create({
          data: {
            userId: caseRecord.patientId,
            type: 'DOCUMENT',
            title: 'Document Requested',
            message: `Please upload: ${req.documentType}`,
            link: `/patient/documents?caseId=${req.caseId}`,
            priority: req.priority || 'NORMAL',
            category: 'DOCUMENT',
          },
        });
      }

      return NextResponse.json({ 
        requests: createdRequests,
        count: createdRequests.length 
      }, { status: 201 });
    }

    return NextResponse.json(
      { error: 'Invalid request format' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error creating document request:', error);
    return NextResponse.json(
      { error: 'Failed to create document request' },
      { status: 500 }
    );
  }
}

