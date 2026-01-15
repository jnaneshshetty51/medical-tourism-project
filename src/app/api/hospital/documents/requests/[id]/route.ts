import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT /api/hospital/documents/requests/[id] - Update request (approval/verification)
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
      approvalStatus,
      rejectionReason,
      verificationStatus,
      fulfilledDocumentId,
      notes,
    } = data;

    const updates: any = {
      status,
      notes,
    };

    // Handle approval
    if (approvalStatus) {
      updates.approvalStatus = approvalStatus;
      if (approvalStatus === 'APPROVED') {
        updates.approvedBy = session.user.id;
        updates.approvedAt = new Date();
      } else if (approvalStatus === 'REJECTED') {
        updates.rejectionReason = rejectionReason;
      }
    }

    // Handle verification
    if (verificationStatus) {
      updates.verificationStatus = verificationStatus;
      if (verificationStatus === 'VERIFIED') {
        updates.verifiedBy = session.user.id;
        updates.verifiedAt = new Date();
      }
    }

    // Handle fulfillment
    if (fulfilledDocumentId) {
      updates.fulfilledDocumentId = fulfilledDocumentId;
      updates.fulfilledBy = session.user.id;
      updates.fulfilledAt = new Date();
      updates.status = 'FULFILLED';
    }

    const updated = await prisma.documentRequest.update({
      where: { id },
      data: updates,
      include: {
        case: {
          include: {
            patient: true,
          },
        },
        fulfilledDocument: true,
      },
    });

    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error('Error updating document request:', error);
    return NextResponse.json(
      { error: 'Failed to update document request' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/documents/requests/[id]/remind - Send reminder
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const docRequest = await prisma.documentRequest.findUnique({
      where: { id },
      include: {
        case: {
          include: {
            patient: true,
          },
        },
      },
    });

    if (!docRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    // Update reminder count
    await prisma.documentRequest.update({
      where: { id },
      data: {
        reminderCount: { increment: 1 },
        lastReminderSent: new Date(),
      },
    });

    // Create notification for patient
    await prisma.notification.create({
      data: {
        userId: docRequest.requestedFrom,
        type: 'REMINDER',
        title: '📄 Document Reminder',
        message: `Reminder: Please upload ${docRequest.documentType}`,
        link: `/patient/documents?caseId=${docRequest.caseId}`,
        priority: docRequest.priority,
        category: 'DOCUMENT',
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending reminder:', error);
    return NextResponse.json({ error: 'Failed to send reminder' }, { status: 500 });
  }
}

