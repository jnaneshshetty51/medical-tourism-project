import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { validateDoctorForCase } from '@/lib/doctor-validation';

// POST /api/hospital/doctors/[id]/assign - Assign doctor to case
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
    const data = await request.json();
    const { caseId, role, notes } = data;

    if (!caseId) {
      return NextResponse.json({ error: 'Case ID is required' }, { status: 400 });
    }

    // Check if assignment already exists
    const existing = await prisma.caseAssignment.findUnique({
      where: {
        caseId_doctorId_role: {
          caseId,
          doctorId: id,
          role: role || 'PRIMARY',
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Doctor already assigned to this case' },
        { status: 400 }
      );
    }

    // Check if doctor is verified
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        isVerified: true,
        verificationStatus: true,
      },
    });

    if (!doctor) {
      return NextResponse.json(
        { error: 'Doctor not found' },
        { status: 404 }
      );
    }

    if (!doctor.isVerified || doctor.verificationStatus !== 'VERIFIED') {
      return NextResponse.json(
        {
          error: 'Doctor must be verified before assignment',
          code: 'DOCTOR_NOT_VERIFIED',
          verificationStatus: doctor.verificationStatus,
        },
        { status: 403 }
      );
    }

    // Perform logic-based validation
    const validation = await validateDoctorForCase(id, caseId);
    if (!validation.isValid) {
      return NextResponse.json({
        error: validation.error,
        code: validation.code,
        limit: validation.limit,
        current: validation.current
      }, { status: 400 });
    }

    const assignment = await prisma.caseAssignment.create({
      data: {
        caseId,
        doctorId: id,
        role: role || 'PRIMARY',
        assignedBy: session.user.id,
        notes,
      },
      include: {
        doctor: true,
        case: {
          include: {
            patient: true,
          },
        },
      },
    });

    // Create notification for doctor if they have portal access
    if (assignment.doctor.userId) {
      await prisma.notification.create({
        data: {
          userId: assignment.doctor.userId,
          type: 'CASE_ASSIGNMENT',
          title: '👨‍⚕️ New Case Assigned',
          message: `You have been assigned to case: ${assignment.case.patient.name}`,
          link: `/hospital/cases/${caseId}`,
          priority: 'HIGH',
          category: 'CASE',
        },
      });
    }

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    console.error('Error assigning doctor:', error);
    return NextResponse.json({ error: 'Failed to assign doctor' }, { status: 500 });
  }
}

